import api from "../../../services/api.js";

export const getSongs = async (params = {}, config = {}) => {
    const response = await api.get("/songs", { params, ...config });
    return response.data;
};

export const getSongBySlug = async (slug, config = {}) => {
    const response = await api.get(`/songs/${encodeURIComponent(slug)}`, config);
    return response.data;
};

export const getSongLyrics = async (slug, config = {}) => {
    const response = await api.get(
        `/songs/${encodeURIComponent(slug)}/lyrics`,
        { responseType: "text", ...config },
    );
    return response.data;
};

export const createSong = async (formData) => {
    const response = await api.post("/songs", formData);
    return response.data;
};

export const updateSong = async (songId, formData) => {
    const response = await api.patch(`/songs/${songId}`, formData);
    return response.data;
};

export const deleteSong = async (songId) => {
    const response = await api.delete(`/songs/${songId}`);
    return response.data;
};
