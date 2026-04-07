import axios from "axios";
import { API_BASE_URL } from "../utils/constants";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 600000, // 10 minutes for massive document processing using local CPU embeddings
});

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function sendMessage(question) {
  const response = await api.post("/chat", { question });
  return response.data;
}

export async function getModel() {
  const response = await api.get("/model");
  return response.data;
}

export async function switchModel(model) {
  const response = await api.put("/model", { model });
  return response.data;
}

export default api;
