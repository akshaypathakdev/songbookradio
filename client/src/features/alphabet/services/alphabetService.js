import api from "../../../services/api.js";

export const getAlphabetSongs = (letter, params = {}, config = {}) => {
    return api.get(`/songs/alphabet/${letter}`, {
        ...config,
        params,
    });
};