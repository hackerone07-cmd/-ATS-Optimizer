import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../utils/ApiError.js";

dotenv.config();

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

const ASSESSMENT_QUESTIONS = [
  { question: "Explain the difference between let, const, and var in JavaScript.", category: "JavaScript" },
  { question: "What is the time complexity of binary search and how does it work?", category: "DSA" },
  { question: "Describe the difference between SQL and NoSQL databases with examples.", category: "Databases" },
  { question: "Explain how React's virtual DOM improves performance.", category: "Frontend" },
  { question: "What is an API and how does REST differ from GraphQL?", category: "Backend" },
  { question: "Describe the CAP theorem in distributed systems.", category: "System Design" },
  { question: "What is hoisting in JavaScript and how does the event loop work?", category: "JavaScript" },
  { question: "Explain the difference between processes and threads.", category: "OS" },
  { question: "What are the key principles of OOP? Give an example of each.", category: "CS Fundamentals" },
  { question: "How would you design a URL shortener like bit.ly?", category: "System Design" },
];

export function getAssessmentQuestions() {
  return ASSESSMENT_QUESTIONS.map((q, i) => ({ id: i + 1, ...q }));
}

export async function gradeAssessment(answers) {
  const ai = getAiClient();

  const answersText = answers.map((a, i) =>
    `Q${i + 1} (${a.category}): ${a.question}\nAnswer: ${a.userAnswer || "No answer provided"}`
  ).join("\n\n");

  const prompt = `You are a technical skill assessor. Evaluate these answers and return a JSON assessment.

${answersText}

Return ONLY valid JSON:
{
  "scores": [<0-10 score for each question>],
  "overallScore": <0-100>,
  "strengths": ["<strength 1>", "<strength 2>"],
  "weaknesses": ["<area to improve 1>", "<area to improve 2>"]
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });

    return extractJson(response.text);
  } catch (error) {
    throw new ApiError(503, "AI assessment service is busy. Please try again.");
  }
}

export async function generatePersonalizedPlan({ scores, strengths, weaknesses }) {
  const ai = getAiClient();

  const prompt = `You are a career coach creating a 30-day placement preparation plan.

Student's assessment:
- Overall score: ${scores?.overallScore ?? 50}/100
- Strengths: ${strengths?.join(", ") || "None specified"}
- Weaknesses: ${weaknesses?.join(", ") || "None specified"}

Create a 30-day plan. First week should focus on improving weak areas. Final week should focus on mock interviews and revision.

Return ONLY valid JSON:
{
  "days": [
    {
      "day": <1-30>,
      "focus": "<daily focus topic>",
      "tasks": [
        { "task": "<specific task>", "duration": "<time estimate e.g. 45min>" }
      ]
    }
  ]
}

Each day must have 3-5 specific, actionable tasks with time estimates.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
    });

    return extractJson(response.text);
  } catch (error) {
    throw new ApiError(503, "AI plan generation service is busy. Please try again.");
  }
}

const COMPANY_REQUIREMENTS = {
  "tcs-nqt": { skills: ["aptitude", "reasoning", "verbal", "coding", "java"], weight: 3 },
  "infosys-infytq": { skills: ["java", "python", "dbms", "oop", "sql"], weight: 3 },
  "wipro-wilp": { skills: ["full stack", "problem solving", "communication", "html", "css", "javascript"], weight: 2 },
  amazon: { skills: ["dsa", "system design", "leadership", "algorithms", "design patterns"], weight: 4 },
  flipkart: { skills: ["dsa", "product sense", "scalability", "algorithms", "machine coding"], weight: 4 },
};

export function calculateReadiness(assessmentResult, companyId) {
  const req = COMPANY_REQUIREMENTS[companyId];
  if (!req) return { company: companyId, score: 50, gaps: [] };

  const weaknesses = (assessmentResult.weaknesses || []).map(w => w.toLowerCase());
  const strengths = (assessmentResult.strengths || []).map(s => s.toLowerCase());
  const score = assessmentResult.overallScore || 50;

  const gaps = req.skills.filter(skill =>
    weaknesses.some(w => w.includes(skill))
  );

  const deduction = gaps.length * req.weight;
  const readinessScore = Math.max(0, Math.min(100, score - deduction));

  return {
    company: companyId,
    score: readinessScore,
    gaps: gaps.map(skill => ({
      skill,
      severity: weaknesses.some(w => w.includes(skill) && (w.includes("weak") || w.includes("poor") || w.includes("lack"))) ? "high" : "medium",
      suggestion: `Focus on improving your ${skill} skills. Practice with ${companyId === "amazon" || companyId === "flipkart" ? "LeetCode medium/hard problems" : companyId === "tcs-nqt" ? "aptitude and basic coding problems" : "concept tutorials and hands-on projects"}.`,
    })),
  };
}

export { COMPANY_REQUIREMENTS };
