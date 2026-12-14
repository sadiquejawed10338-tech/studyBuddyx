import api from "./axios";

export const chatApi = {
  send: (payload) => api.post("/chat", payload).then((r) => r.data),
  conversations: () => api.get("/chat/conversations").then((r) => r.data),
  history: (id) => api.get(`/chat/conversations/${id}`).then((r) => r.data),
  remove: (id) => api.delete(`/chat/conversations/${id}`),
};

export const quizApi = {
  generate: (payload) => api.post("/quiz", payload).then((r) => r.data),
};
