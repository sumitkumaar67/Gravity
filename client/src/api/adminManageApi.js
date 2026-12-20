import api from "./axios";

// Mentors
export async function getPendingMentors() {
  const response = await api.get("/mentor/notApproved");
  return response.data.data;
}

export async function getApprovedMentors() {
  const response = await api.get("/mentors/allApproved");
  return response.data.data;
}

export async function approveMentor(id) {
  const response = await api.patch(`/mentor/apporveMentor/${id}`);
  return response.data;
}

export async function removeMentor(id) {
  const response = await api.delete(`/mentor/removeMentor/${id}`);
  return response.data;
}

// Notices
export async function getAdminNotices(limit = 50) {
  const response = await api.get("/notices", {
    params: { page: 1, limit },
  });
  return response.data.data;
}

export async function createNotice(formData) {
  const response = await api.post("/notice/addNotice", formData);
  return response.data;
}

export async function updateNotice({ id, formData }) {
  const response = await api.put(`/notice/updateNotice/${id}`, formData);
  return response.data;
}

export async function deleteNotice(id) {
  const response = await api.delete(`/notice/deleteNotice/${id}`);
  return response.data;
}

// Library
export async function getAdminLibraryItems(limit = 50) {
  const response = await api.get("/library/items", {
    params: { page: 1, limit },
  });
  return response.data.data;
}

export async function createLibraryItem(payload) {
  const response = await api.post("/library/addItem", payload);
  return response.data;
}

export async function updateLibraryItem({ id, payload }) {
  const response = await api.put(`/library/updateItem/${id}`, payload);
  return response.data;
}

export async function deleteLibraryItem(id) {
  const response = await api.delete(`/library/deleteItem/${id}`);
  return response.data;
}
