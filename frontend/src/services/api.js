import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000
});

export async function getMovies(params = {}, options = {}) {
  const response = await api.get("/movies", { params, ...options });
  return response.data.data;
}

export async function getMovie(id) {
  const response = await api.get(`/movies/${id}`);
  return response.data.data;
}

export async function createMovie(movie) {
  const response = await api.post("/movies", movie);
  return response.data.data;
}

export async function updateMovie(id, movie) {
  const response = await api.put(`/movies/${id}`, movie);
  return response.data.data;
}

export async function deleteMovie(id) {
  await api.delete(`/movies/${id}`);
}

export async function getStatistics() {
  const response = await api.get("/statistics");
  return response.data.data;
}

export function getErrorMessage(error) {
  return error.response?.data?.error || error.message || "Something went wrong. Please try again.";
}
