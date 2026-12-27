
import api from "../../../services/api.js";

// Public: Fetch all categories.
export const getCategories = async (params = {}, config = {}) => {
    const response = await api.get("/categories", { params, ...config });
    return response.data;
};

// Public: Fetch a category by slug.
export const getCategoryBySlug = async (slug, config = {}) => {
    const response = await api.get(`/categories/${slug}`, config);
    return response.data;
};

// Admin: Create a category.
export const createCategory = async (formData) => {
    const response = await api.post("/categories", formData);
    return response.data;
};

// Admin: Update a category.
export const updateCategory = async (categoryId, formData) => {
    const response = await api.patch(
        `/categories/${categoryId}`,
        formData,
    );

    return response.data;
};

// Admin: Delete a category.
export const deleteCategory = async (categoryId) => {
    const response = await api.delete(`/categories/${categoryId}`);
    return response.data;
};

// Public: Fetch songs belonging to a category.
export const getCategorySongs = async (categoryId, params = {}, config = {}) => {
    const response = await api.get(
        `/categories/${categoryId}/songs`,
        { params, ...config },
    );

    return response.data;
};

// Admin: Add an existing song to a category.
export const addSongToCategory = async (categoryId, songId) => {
    const response = await api.post(
        `/categories/${categoryId}/songs/${songId}`,
    );

    return response.data;
};

// Admin: Remove a song from a category.
export const removeSongFromCategory = async (categoryId, songId) => {
    const response = await api.delete(
        `/categories/${categoryId}/songs/${songId}`,
    );

    return response.data;
};
