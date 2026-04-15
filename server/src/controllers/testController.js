const pool = require("../config/db");

const getAssignmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const assignmentResult = await pool.query(
      "SELECT * FROM assignments WHERE id = $1",
      [id]
    );

    if (assignmentResult.rows.length === 0) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const questionsResult = await pool.query(
      `SELECT id, question_text, option_a, option_b, option_c, option_d
       FROM assignment_questions
       WHERE assignment_id = $1
       ORDER BY id ASC`,
      [id]
    );

    res.json({
      ...assignmentResult.rows[0],
      questions: questionsResult.rows,
    });
  } catch (error) {
    console.error("getAssignmentById error:", error);
    res.status(500).json({ message: error.message });
  }
};

const submitTest = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    const userId = req.session.user.id;

    const questionsResult = await pool.query(
      "SELECT * FROM assignment_questions WHERE assignment_id = $1",
      [id]
    );

    const questions = questionsResult.rows;

    if (questions.length === 0) {
      return res.status(404).json({ message: "No questions found for this assignment" });
    }

    let correctCount = 0;

    const attemptResult = await pool.query(
      `INSERT INTO assignment_attempts (assignment_id, user_id, score, total_questions)
       VALUES ($1, $2, 0, $3)
       RETURNING id`,
      [id, userId, questions.length]
    );

    const attemptId = attemptResult.rows[0].id;

    for (const question of questions) {
      const selectedAnswer = answers[question.id];
      const isCorrect = selectedAnswer === question.correct_answer;

      if (isCorrect) correctCount++;

      await pool.query(
        `INSERT INTO attempt_answers (attempt_id, question_id, selected_answer, is_correct)
         VALUES ($1, $2, $3, $4)`,
        [attemptId, question.id, selectedAnswer, isCorrect]
      );
    }

    const score = ((correctCount / questions.length) * 100).toFixed(2);

    await pool.query(
      "UPDATE assignment_attempts SET score = $1 WHERE id = $2",
      [score, attemptId]
    );

    res.json({
      message: "Test submitted successfully",
      score: parseFloat(score),
      correctAnswers: correctCount,
      totalQuestions: questions.length,
    });
  } catch (error) {
    console.error("submitTest error:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAssignmentById, submitTest };