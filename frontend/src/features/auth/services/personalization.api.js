import api from "./api";

export async function getAssessment() {
  const response = await api.get("/api/personalize/assessment");
  return response.data;
}

export async function submitAssessment({ assessmentId, answers }) {
  const response = await api.post("/api/personalize/assessment/submit", { assessmentId, answers });
  return response.data;
}

export async function getPlan() {
  const response = await api.get("/api/personalize/plan");
  return response.data;
}

export async function updateDay({ planId, day }) {
  const response = await api.post("/api/personalize/plan/update-day", { planId, day });
  return response.data;
}

export async function getReadiness(company) {
  const response = await api.get(`/api/personalize/readiness/${company}`);
  return response.data;
}

export async function getAllReadiness() {
  const response = await api.get("/api/personalize/readiness");
  return response.data;
}

export async function getPersonalizeStatus() {
  const response = await api.get("/api/personalize/status");
  return response.data;
}
