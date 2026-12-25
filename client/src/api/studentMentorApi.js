import api from "./axios";

export async function getMyProfile() {
  try {
    const response = await api.get("/getMyProfile");
    return response.data.data;
  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function saveMyProfile(formData) {
  const response = await api.put("/profile/me", formData);
  return response.data;
}

export async function getPublicMentors() {
  const response = await api.get("/public/mentors");
  return response.data.data;
}

export async function getMentors() {
  const response = await api.get("/allMentors");
  return response.data.data;
}

export async function getMyConnections() {
  const response = await api.get("/connections/me");
  return response.data.data;
}

export async function sendConnectionRequest({ mentorId, message = "" }) {
  const response = await api.post(`/connections/mentor/${mentorId}`, {
    message,
  });
  return response.data;
}
