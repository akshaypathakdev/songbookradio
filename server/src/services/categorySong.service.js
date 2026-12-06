import {
    categoryExists,
    createMembership,
    deleteMembership,
    findCategoryAndSong,
    findLastSongInCategory,
    findMembership,
    getCategorySongs as fetchCategorySongs,
} from "../repositories/categorySong.repository.js";

// Add an existing song to a category.
export const addSongToCategory = async (categoryId, songId) => {
    const [category, song] = await findCategoryAndSong(categoryId, songId);

    if (!category) {
        return {
            error: "category-not-found",
        };
    }

    if (!song) {
        return {
            error: "song-not-found",
        };
    }

    // Prevent duplicate membership.
    const existingMembership = await findMembership(categoryId, songId);

    if (existingMembership) {
        return {
            error: "membership-exists",
        };
    }

    // Append the song to the end of the category.
    const lastSong = await findLastSongInCategory(categoryId);

    const position = lastSong ? lastSong.position + 1 : 0;

    const categorySong = await createMembership({
        categoryId,
        songId,
        position,
    });

    return {
        categorySong,
    };
};

// Fetch songs belonging to a category.
export const getCategorySongs = async (categoryId, query) => {
    const categoryIsFound = await categoryExists(categoryId);

    if (!categoryIsFound) {
        return null;
    }

    const page = Math.max(
        1,
        Number.parseInt(query.page, 10) || 1,
    );

    const limit = Math.min(
        100,
        Math.max(
            1,
            Number.parseInt(query.limit, 10) || 20,
        ),
    );

    return fetchCategorySongs(categoryId, page, limit);
};

// Remove a song from a category.
export const removeSongFromCategory = async (categoryId, songId) => {
    return deleteMembership(categoryId, songId);
};
