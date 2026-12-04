import api from "../../../services/api.js";

export const getSongs = async (params = {}) => {
    const response = await api.get("/songs", { params });
    return response.data;
};
