import api from "./axios";

export async function getMentorProfile() {
  try {
    const response = await api.get("/mentors/me");
    return response.data.data;
  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function saveMentorProfile(formData) {
  const response = await api.put("/mentors/me", formData);
  return response.data;
}

export async function getMentorRequests() {
  const response = await api.get("/mentor/getRequestList");
  return response.data.data;
}

export async function acceptConnectionRequest(id) {
  const response = await api.put(`/requests/accept/${id}`);
  return response.data;
}

export async function declineConnectionRequest(id) {
  const response = await api.put(`/requests/decline/${id}`);
  return response.data;
}
