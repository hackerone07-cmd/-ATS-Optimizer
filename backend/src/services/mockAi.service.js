import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../utils/ApiError.js";

dotenv.config();

const COMPANY_PACKS = {
  "tcs-nqt": { name: "TCS NQT", focus: "TCS National Qualifier Test — aptitude, coding, verbal" },
  "infosys-infytq": { name: "Infosys InfyTQ", focus: "Infosys InfyTQ — Java, Python, DBMS, OOP" },
  "wipro-wilp": { name: "Wipro WILP", focus: "Wipro WILP — full stack, problem solving, communication" },
  amazon: { name: "Amazon SDE", focus: "Amazon SDE — DSA, system design, leadership principles" },
  flipkart: { name: "Flipkart SDE", focus: "Flipkart SDE — DSA, product sense, scalability" },
  general: { name: "General", focus: "General tech interview — mixed technical and behavioral" },
};

function getAiClient() {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_GEMINI_API_KEY is missing");
  return new GoogleGenAI({ apiKey });
}

function extractJson(text) {
  const raw = String(text ?? "").trim();
  try { return JSON.parse(raw); } catch {
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (match?.[1]) return JSON.parse(match[1]);
    throw new Error("Failed to parse AI response as JSON");
  }
}

export async function generateMockQuestions({ company, role, questionCount = 8 }) {
  const ai = getAiClient();
  const pack = COMPANY_PACKS[company] || COMPANY_PACKS.general;

  const prompt = `You are a technical interviewer for ${pack.name}. Generate a mock interview question set.

Company focus: ${pack.focus}
Role: ${role}
Number of questions: ${questionCount}

Generate diverse questions covering:
- 4 technical questions (DSA, system design, or role-specific)
- 2 coding questions (algorithmic — include problem description, examples, constraints)
- 2 behavioral questions (STAR format)

Return ONLY valid JSON array with this exact structure:
[
  {
    "question": "question text",
    "type": "technical" | "coding" | "behavioral"
  }
]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });

    const questions = extractJson(response.text);
    return questions;
  } catch (error) {
    throw new ApiError(503, "AI service is busy. Please try again.");
  }
}

export async function evaluateAnswer({ question, type, userAnswer, code }) {
  const ai = getAiClient();

  const codeContext = code ? `\nCandidate's code:\n\`\`\`\n${code}\n\`\`\`` : "";
  const prompt = `You are a strict but fair technical interviewer. Evaluate the candidate's answer.

Question: ${question}
Question type: ${type}
Candidate's answer: ${userAnswer}${codeContext}

Evaluate and return ONLY valid JSON:
{
  "score": <integer 1-10>,
  "feedback": "<2-3 sentence constructive feedback on what was good and what to improve>",
  "modelAnswer": "<a concise model answer showing what a strong response looks like>"
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });

    return extractJson(response.text);
  } catch (error) {
    throw new ApiError(503, "AI service is busy. Please try again.");
  }
}

export async function generateSummary(session) {
  const ai = getAiClient();
  const answers = session.questions.map((q, i) =>
    `Q${i + 1} (${q.type}): ${q.question}\nScore: ${q.score}/10\nFeedback: ${q.feedback}`
  ).join("\n\n");

  const prompt = `A candidate completed a mock interview. Summarize their performance.

Answers and scores:
${answers}

Return ONLY valid JSON:
{
  "overallScore": <calculated average score 0-10>,
  "summary": "<2-3 sentence overall assessment of strengths and areas to improve>"
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });

    return extractJson(response.text);
  } catch (error) {
    const avg = session.questions.reduce((s, q) => s + (q.score || 0), 0) / session.questions.length;
    return {
      overallScore: Math.round(avg * 10) / 10,
      summary: "Mock interview completed. Review each question's feedback for detailed improvement areas.",
    };
  }
}

export async function generateResumeQuestions({ resumeText, role, questionCount = 8 }) {
  const ai = getAiClient();

  const prompt = `You are a technical interviewer. A candidate has uploaded their resume. Generate interview questions based on their actual experience, projects, skills, and qualifications.

Resume content:
${resumeText.substring(0, 3000)}

Role they are targeting: ${role || "Software Developer"}

Generate ${questionCount} diverse questions:
- 3 technical questions targeting their specific skills and experience
- 2 coding questions relevant to their projects (algorithmic — include problem description, examples, constraints)
- 2 behavioral questions based on their work experience (STAR format)
- 1 system design question if they have 3+ years experience

Return ONLY valid JSON array with this exact structure:
[
  {
    "question": "question text",
    "type": "technical" | "coding" | "behavioral"
  }
]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });

    const questions = extractJson(response.text);
    return questions;
  } catch (error) {
    throw new ApiError(503, "AI service is busy. Please try again.");
  }
}

export async function generateInsights(session) {
  const ai = getAiClient();
  const answers = session.questions.map((q, i) =>
    `Q${i + 1} (${q.type}): ${q.question}\nAnswer: ${q.userAnswer?.substring(0, 300) || "No answer"}\nScore: ${q.score}/10\nFeedback: ${q.feedback}`
  ).join("\n\n");

  const prompt = `A candidate completed a mock interview. Provide detailed performance insights.

Answers and scores:
${answers}

Return ONLY valid JSON:
{
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["area to improve 1", "area to improve 2"],
  "insight": "A 2-3 sentence performance insight",
  "recommendation": "One specific thing to focus on next"
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });

    return extractJson(response.text);
  } catch (error) {
    return {
      strengths: ["Completed the interview"],
      improvements: ["Review feedback for each question"],
      insight: "Interview completed successfully.",
      recommendation: "Practice more questions in your weak areas.",
    };
  }
}

export { COMPANY_PACKS };
