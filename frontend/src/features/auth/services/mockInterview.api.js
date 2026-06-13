import api from "./api";

export async function startInterview({ company, role }) {
  const response = await api.post("/api/mock-interview/start", { company, role });
  return response.data;
}

export async function startResumeInterview({ file, role }) {
  const formData = new FormData();
  formData.append("resume", file);
  if (role) formData.append("role", role);
  const response = await api.post("/api/mock-interview/start-resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function getQuestion(sessionId) {
  const response = await api.get(`/api/mock-interview/question/${sessionId}`);
  return response.data;
}

export async function submitAnswer({ sessionId, answer, code }) {
  const response = await api.post(`/api/mock-interview/answer/${sessionId}`, { answer, code });
  return response.data;
}

export async function getSession(sessionId) {
  const response = await api.get(`/api/mock-interview/session/${sessionId}`);
  return response.data;
}

export async function listSessions() {
  const response = await api.get("/api/mock-interview/sessions");
  return response.data;
}

export async function getProgress() {
  const response = await api.get("/api/mock-interview/progress");
  return response.data;
}
