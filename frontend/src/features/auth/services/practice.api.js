import api from "./api";

export async function getPracticeUsage() {
  const response = await api.get("/api/practice/usage");
  return response.data;
}

export async function generatePracticeTest({ category, topic, role, numQuestions }) {
  const response = await api.post("/api/practice/generate", {
    category,
    topic,
    role,
    numQuestions,
  });
  return response.data;
}

export async function evaluatePracticeTest({ category, topic, questions, answers }) {
  const response = await api.post("/api/practice/evaluate", {
    category,
    topic,
    questions,
    answers,
  });
  return response.data;
}
