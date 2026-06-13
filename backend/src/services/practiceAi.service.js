import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../utils/ApiError.js";

dotenv.config();

function getAiClient() {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) throw new ApiError(500, "GOOGLE_GEMINI_API_KEY is missing");
  return new GoogleGenAI({ apiKey });
}

function parseAiJson(rawText) {
  const text = String(rawText ?? "").trim();
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (!match?.[1]) throw new Error("Invalid JSON from AI");
    return JSON.parse(match[1]);
  }
}

function normalizeAiError(error, actionLabel) {
  const details = error?.error || error;
  const msg = `${details?.status || ""} ${details?.message || ""}`.toLowerCase();
  const code = details?.code || error?.statusCode;

  if (code === 429 || code === 503 || msg.includes("busy") || msg.includes("unavailable") || msg.includes("resource exhausted")) {
    throw new ApiError(503, `The AI assistant is busy right now. Please try again in a moment.`);
  }
  throw new ApiError(500, `We couldn't ${actionLabel}. Please try again shortly.`);
}

const TEST_GENERATION_PROMPT = `You are an expert technical interviewer and exam creator. Generate a practice test based on the user's selection.

## TASK
Generate exactly {numQuestions} high-quality practice questions for the given category and topic.

## CATEGORY: {category}
## TOPIC: {topic}
## ROLE: {role}

## QUESTION TYPES
Generate a MIX of these question types based on the category:
- "mcq": Multiple choice with 4 options (A, B, C, D). Best for factual/theoretical questions.
- "short_answer": Brief text answers. Best for concept explanations.
- "coding": Code-writing problems. Best for programming topics.
- "system_design": Open-ended design problems. Best for system design topics.

## DIFFICULTY DISTRIBUTION
- 30% easy, 50% medium, 20% hard

## OUTPUT SCHEMA
Return ONLY valid JSON — no markdown, no code fences, no explanations.

{
  "title": "<descriptive test title>",
  "description": "<brief description of what this test covers>",
  "questions": [
    {
      "id": 1,
      "type": "mcq",
      "question": "<question text>",
      "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
      "correctAnswer": "<correct option letter A/B/C/D>",
      "explanation": "<why this answer is correct>",
      "difficulty": "easy|medium|hard",
      "tags": ["<topic tag>"]
    },
    {
      "id": 2,
      "type": "short_answer",
      "question": "<question text>",
      "correctAnswer": "<model answer text>",
      "explanation": "<detailed explanation>",
      "difficulty": "easy|medium|hard",
      "tags": ["<topic tag>"]
    },
    {
      "id": 3,
      "type": "coding",
      "question": "<coding problem statement>",
      "correctAnswer": "<working code solution>",
      "explanation": "<approach explanation>",
      "difficulty": "easy|medium|hard",
      "tags": ["<topic tag>"]
    },
    {
      "id": 4,
      "type": "system_design",
      "question": "<system design prompt>",
      "correctAnswer": "<key points for a strong answer>",
      "explanation": "<design considerations>",
      "difficulty": "easy|medium|hard",
      "tags": ["<topic tag>"]
    }
  ]
}

## RULES
- Each question must have an "id" (sequential starting from 1)
- MCQ questions MUST have exactly 4 options and correctAnswer must be one of "A", "B", "C", "D"
- Short answer questions MUST have a model answer in correctAnswer
- Coding questions MUST have working code in correctAnswer
- System design questions MUST have key points in correctAnswer
- Every question MUST have an explanation
- Questions should be specific and test real knowledge, not vague
- Avoid duplicate or near-duplicate questions
- Start with { and end with } — no text before or after`;

const EVALUATION_PROMPT = `You are an expert examiner evaluating a candidate's test answers. Grade each answer fairly and provide constructive feedback.

## TEST CONTEXT
- Category: {category}
- Topic: {topic}

## QUESTIONS AND ANSWERS
{questionsAndAnswers}

## EVALUATION RULES
1. For MCQ: Compare the candidate's answer against the correct answer. Mark correct or incorrect.
2. For short_answer: Evaluate based on correctness, completeness, and clarity. Score 0-100.
3. For coding: Check if the code solves the problem, handles edge cases, and follows good practices. Score 0-100.
4. For system_design: Evaluate based on completeness of the design, trade-off analysis, and practical considerations. Score 0-100.

## OUTPUT SCHEMA
Return ONLY valid JSON — no markdown, no code fences, no explanations.

{
  "score": <overall score 0-100>,
  "totalQuestions": <number>,
  "correctCount": <number of correct answers>,
  "results": [
    {
      "questionId": <id>,
      "correct": <boolean>,
      "score": <0-100 for text answers, 0 or 100 for MCQ>,
      "feedback": "<detailed feedback on the answer>",
      "modelAnswer": "<the ideal answer>"
    }
  ],
  "summary": "<overall performance summary>",
  "strengths": ["<strength area 1>", "<strength area 2>"],
  "improvements": ["<area to improve 1>", "<area to improve 2>"]
}`;

export async function generatePracticeTest({ category, topic, role, numQuestions = 15 }) {
  const ai = getAiClient();

  const prompt = TEST_GENERATION_PROMPT
    .replace("{numQuestions}", String(numQuestions))
    .replace("{category}", category)
    .replace("{topic}", topic)
    .replace("{role}", role || "General");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { temperature: 0.7, maxOutputTokens: 8192 },
    });

    const rawText = response.text;
    const data = parseAiJson(rawText);

    if (!data.questions || !Array.isArray(data.questions) || data.questions.length === 0) {
      throw new ApiError(500, "AI returned empty test. Please try again.");
    }

    const normalized = data.questions.map((q, i) => ({
      id: q.id || i + 1,
      type: ["mcq", "short_answer", "coding", "system_design"].includes(q.type) ? q.type : "mcq",
      question: String(q.question || ""),
      options: Array.isArray(q.options) ? q.options.map(String) : undefined,
      correctAnswer: String(q.correctAnswer || ""),
      explanation: String(q.explanation || ""),
      difficulty: ["easy", "medium", "hard"].includes(q.difficulty) ? q.difficulty : "medium",
      tags: Array.isArray(q.tags) ? q.tags.map(String) : [],
    }));

    return {
      title: String(data.title || `${topic} Practice Test`),
      description: String(data.description || `Test your knowledge in ${topic}`),
      questions: normalized,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    normalizeAiError(error, "generate the practice test");
  }
}

export async function evaluatePracticeTest({ category, topic, questions, answers }) {
  const ai = getAiClient();

  const questionsAndAnswers = questions.map((q) => {
    const userAnswer = answers[q.id] || "No answer provided";
    return `Question ${q.id} (${q.type}): ${q.question}\nCorrect Answer: ${q.correctAnswer}\nStudent Answer: ${userAnswer}`;
  }).join("\n\n---\n\n");

  const prompt = EVALUATION_PROMPT
    .replace("{category}", category)
    .replace("{topic}", topic)
    .replace("{questionsAndAnswers}", questionsAndAnswers);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { temperature: 0.3, maxOutputTokens: 8192 },
    });

    const rawText = response.text;
    const data = parseAiJson(rawText);

    if (!data.results || !Array.isArray(data.results)) {
      throw new ApiError(500, "AI returned invalid evaluation. Please try again.");
    }

    return {
      score: typeof data.score === "number" ? Math.round(data.score) : 0,
      totalQuestions: data.totalQuestions || questions.length,
      correctCount: data.correctCount || 0,
      results: data.results.map((r) => ({
        questionId: r.questionId,
        correct: Boolean(r.correct),
        score: typeof r.score === "number" ? Math.round(r.score) : 0,
        feedback: String(r.feedback || ""),
        modelAnswer: String(r.modelAnswer || ""),
      })),
      summary: String(data.summary || ""),
      strengths: Array.isArray(data.strengths) ? data.strengths.map(String) : [],
      improvements: Array.isArray(data.improvements) ? data.improvements.map(String) : [],
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    normalizeAiError(error, "evaluate your answers");
  }
}
