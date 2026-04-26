
import axios from "axios";

export const API_BASE =
  process.env.REACT_APP_API_URL ||
  process.env.REACT_APP_API ||
  "http://127.0.0.1:8000";

const http = axios.create({ baseURL: API_BASE });

http.interceptors.request.use((config) => {
  const tok = localStorage.getItem("sma_token");
  if (tok) config.headers.Authorization = `Bearer ${tok}`;
  return config;
});

http.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("sma_token");
      if (!location.pathname.startsWith("/login")) location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// auth
export const login = (email, password) => http.post("/auth/login", { email, password });
export const register = (email, name, password) => http.post("/auth/register", { email, name, password });
export const me = () => http.get("/auth/me");

// cases
export const listCases = () => http.get("/cases");
export const createCase = (data) => http.post("/cases", data);
export const getCase = (id) => http.get(`/cases/${id}`);
export const deleteCase = (id) => http.delete(`/cases/${id}`);
export const analyzeCase = (id) => http.post(`/cases/${id}/analyze`);
export const caseSnapshot = (id) => http.get(`/cases/${id}/snapshot`);
export const caseFetch = (id, payload) => http.post(`/cases/${id}/fetch`, payload || {});
export const caseChat = (id, question) => http.post(`/cases/${id}/chat`, { question });
export async function downloadReport(id, fmt = "pdf") {
  const res = await http.get(`/cases/${id}/report.${fmt}`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `case_${id}_report.${fmt}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// data
export const fetchPosts = (keyword, limit = 60) =>
  http.get(`/fetch`, { params: { keyword, limit } });

// modules
export const sentimentApi = (posts) => http.post("/sentiment", { posts });
export const trendsApi = (posts) => http.post("/trends", { posts });
export const networkApi = (payload) => http.post("/network", payload);
export const recommendApi = (payload) => http.post("/recommend", payload);
export const fakeNewsApi = (payload) => http.post("/fake-news", payload);
export const segmentApi = (payload) => http.post("/segment", payload);
export const adsApi = (payload) => http.post("/ads", payload);
export const influencersApi = (payload) => http.post("/influencers", payload);
export const realtimeApi = (keyword) => http.get(`/realtime`, { params: { keyword } });
export const competitorApi = (a, b) => http.post("/competitor", { a, b });
export const predictApi = (features) => http.post("/predict", { features });
export const anomalyApi = (posts) => http.post("/anomaly", { posts });

export default http;

