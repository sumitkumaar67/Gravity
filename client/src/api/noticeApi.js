import api from "./axios";

export async function getNotices(limit=5){
    const response = await api.get("/notices",{params:{page:1,limit},});
    return response.data.data;
}