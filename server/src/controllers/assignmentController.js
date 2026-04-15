const pool = require("../config/db");
const { generateAssignmentFromAI } = require("../services/aiService");

const generateFallbackQuestions = (topics = [], difficulty = 1, questionCount = 5) => {
  const topicLabel =
    Array.isArray(topics) && topics.length > 0 ? topics.join(", ") : "General";

  const questions = [];

  for (let i = 1; i <= Number(questionCount); i++) {
    questions.push({
      question_text: `Question ${i} on ${topicLabel} (Difficulty ${difficulty})`,
      option_a: "A",
      option_b: "B",
      option_c: "C",
      option_d: "D",
      correct_answer: "A",
    });
  }

  return questions;
};

const createAssignment = async (req, res) => {
  const client = await pool.connect();

  try {
    const user = req.session.user;
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { language, languages, difficulty, questionCount } = req.body;

    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO assignments (title, language, difficulty, question_count, created_by, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING *`,
      [`${language.toUpperCase()} Assignment`, language, difficulty, questionCount, user.id]
    );

    const aiResult = await generateAssignmentFromAI(language, difficulty, questionCount);

    console.log("AI raw questions:", aiResult);

    const questions = Array.isArray(aiResult)
      ? aiResult
      : Array.isArray(aiResult?.questions)
      ? aiResult.questions
      : [];

    if (questions.length === 0) {
      throw new Error("AI failed to generate valid questions array");
    }

    for (const question of questions) {
      await client.query(
        `INSERT INTO assignment_questions
         (assignment_id, question_text, option_a, option_b, option_c, option_d, correct_answer)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          result.rows[0].id,
          question.question_text,
          question.option_a,
          question.option_b,
          question.option_c,
          question.option_d,
          String(question.correct_answer).trim().toUpperCase(),
        ]
      );
    }

    await client.query("COMMIT");

    const questionsResult = await client.query(
      `SELECT * FROM assignment_questions WHERE assignment_id = $1 ORDER BY id ASC`,
      [result.rows[0].id]
    );

    return res.status(201).json({
      message: "Assignment created successfully",
      assignment: {
        ...result.rows[0],
        questions: questionsResult.rows,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("createAssignment error:", error);
    return res.status(500).json({
      message: "Failed to create assignment",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

const getAssignments = async (req, res) => {
  try {
    const user = req.session.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    let result;

    if (user.role === "admin") {
      result = await pool.query(`
        SELECT *
        FROM assignments
        ORDER BY created_at DESC
      `);
    } else {
      result = await pool.query(
        `
        SELECT *
        FROM assignments
        WHERE created_by = $1
        ORDER BY created_at DESC
        `,
        [user.id]
      );
    }

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("getAssignments error:", error);
    return res.status(500).json({
      message: "Failed to fetch assignments",
      error: error.message,
    });
  }
};

const getAssignmentById = async (req, res) => {
  const { id } = req.params;

  try {
    if (!id || Number.isNaN(Number(id))) {
      return res.status(400).json({ message: "Invalid assignment id" });
    }

    const assignmentResult = await pool.query(
      `
      SELECT *
      FROM assignments
      WHERE id = $1
      LIMIT 1
      `,
      [id]
    );

    if (assignmentResult.rows.length === 0) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const questionsResult = await pool.query(
      `
      SELECT *
      FROM assignment_questions
      WHERE assignment_id = $1
      ORDER BY id ASC
      `,
      [id]
    );

    return res.status(200).json({
      ...assignmentResult.rows[0],
      questions: questionsResult.rows,
    });
  } catch (error) {
    console.error("getAssignmentById error:", error);
    return res.status(500).json({
      message: "Failed to fetch assignment",
      error: error.message,
    });
  }
};

const updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, language, languages, difficulty } = req.body;
    const user = req.session.user;

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can update assignments" });
    }

    const existing = await pool.query(
      `SELECT * FROM assignments WHERE id = $1 AND created_by = $2`,
      [id, user.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Assignment not found or unauthorized" });
    }

    const selectedLanguage =
      language ||
      (Array.isArray(languages) && languages.length > 0 ? languages[0] : existing.rows[0].language);

    const safeTitle =
      typeof title === "string" && title.trim()
        ? title.trim()
        : existing.rows[0].title;

    const safeDifficulty =
      difficulty !== undefined && difficulty !== null && difficulty !== ""
        ? Number(difficulty)
        : existing.rows[0].difficulty;

    const result = await pool.query(
      `
      UPDATE assignments
      SET title = $1, language = $2, difficulty = $3
      WHERE id = $4
      RETURNING *
      `,
      [safeTitle, selectedLanguage, safeDifficulty, id]
    );

    return res.status(200).json({
      message: "Assignment updated successfully",
      assignment: result.rows[0],
    });
  } catch (error) {
    console.error("updateAssignment error:", error);
    return res.status(500).json({
      message: "Failed to update assignment",
      error: error.message,
    });
  }
};

const deleteAssignment = async (req, res) => {
  const client = await pool.connect();

  try {
    const { id } = req.params;
    const user = req.session.user;

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can delete assignments" });
    }

    const existing = await client.query(
      `SELECT * FROM assignments WHERE id = $1 AND created_by = $2`,
      [id, user.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Assignment not found or unauthorized" });
    }

    await client.query("BEGIN");
    await client.query(`DELETE FROM assignment_questions WHERE assignment_id = $1`, [id]);
    await client.query(`DELETE FROM assignment_attempts WHERE assignment_id = $1`, [id]);
    await client.query(`DELETE FROM assignments WHERE id = $1`, [id]);
    await client.query("COMMIT");

    return res.status(200).json({ message: "Assignment deleted successfully" });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("deleteAssignment error:", error);
    return res.status(500).json({
      message: "Failed to delete assignment",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

const submitAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    const user = req.session.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!answers || typeof answers !== "object") {
      return res.status(400).json({ message: "Answers are required" });
    }

    const assignmentCheck = await pool.query(
      `SELECT id FROM assignments WHERE id = $1 LIMIT 1`,
      [id]
    );

    if (assignmentCheck.rows.length === 0) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    let correctAnswers = 0;
    let totalQuestions = 0;

    for (const questionIdStr of Object.keys(answers)) {
      const questionId = Number(questionIdStr);
      const givenAnswer = String(answers[questionIdStr]).trim().toUpperCase();

      if (!questionId || !givenAnswer) continue;

      const questionResult = await pool.query(
        `
        SELECT id, correct_answer, assignment_id
        FROM assignment_questions
        WHERE id = $1
        `,
        [questionId]
      );

      if (questionResult.rows.length === 0) continue;
      if (Number(questionResult.rows[0].assignment_id) !== Number(id)) continue;

      totalQuestions++;
      const correct = String(questionResult.rows[0].correct_answer).trim().toUpperCase();

      if (givenAnswer === correct) {
        correctAnswers++;
      }
    }

    if (totalQuestions === 0) {
      return res.status(400).json({ message: "No valid questions answered" });
    }

    const score = Math.round((correctAnswers / totalQuestions) * 100);

    await pool.query(
      `
      INSERT INTO assignment_attempts (user_id, assignment_id, score)
      VALUES ($1, $2, $3)
      `,
      [user.id, id, score]
    );

    return res.status(200).json({
      message: "Assignment submitted successfully",
      score,
      correctAnswers,
      totalQuestions,
    });
  } catch (error) {
    console.error("submitAssignment error:", error);
    return res.status(500).json({
      message: "Failed to submit assignment",
      error: error.message,
    });
  }
};

module.exports = {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
};