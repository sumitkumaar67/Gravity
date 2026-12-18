import api from "./axios";

export async function getLibraryTags() {
  const response = await api.get("/library/tags");
  return response.data.data;
}

export async function getLibraryItems({ tag = "", search = "", page = 1, limit = 10 }) {
  const params = { page, limit };

  if (tag) params.tag = tag;
  if (search) params.search = search;

  const response = await api.get("/library/items", { params });
  return response.data;
}
