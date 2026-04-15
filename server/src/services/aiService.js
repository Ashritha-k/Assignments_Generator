

const axios = require("axios");

const cleanJson = (text) => {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
};

const generateAssignmentFromAI = async (languages, difficulty, questionCount = 10) => {
  const selectedLanguages = Array.isArray(languages) ? languages : [languages];
  const languageText = selectedLanguages.join(", ");

const prompt = `
Generate a multiple choice assignment quiz.

Selected topics/technologies: ${languageText}
Difficulty: ${difficulty} out of 5
Number of questions: ${questionCount}

Return ONLY valid JSON in this exact format:
{
  "title": "string",
  "questions": [
    {
      "question_text": "string",
      "option_a": "string",
      "option_b": "string",
      "option_c": "string",
      "option_d": "string",
      "correct_answer": "A",
      "explanation": "string",
      "language": "string"
    }
  ]
}

Rules:
- Generate exactly ${questionCount} questions
- Distribute questions across the selected topics as evenly as possible
- Every question must belong to one selected topic only
- Keep explanations short
- No markdown
- No extra text
`;

  const response = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: "You are a quiz generator. Return only valid compact JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.5
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  const text = response.data.choices?.[0]?.message?.content || "";
  const cleaned = cleanJson(text);
  const parsed = JSON.parse(cleaned);

  if (
    !parsed ||
    !parsed.title ||
    !Array.isArray(parsed.questions) ||
    parsed.questions.length !== questionCount
  ) {
    throw new Error("Invalid AI response format");
  }

  return parsed;
};

module.exports = { generateAssignmentFromAI };



