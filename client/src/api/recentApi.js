import api from "./axios";

export async function getRecentChapters(limit = 5) {
  const response = await api.get("/recent", {
    params: { limit },
  });
  return response.data.data;
}
