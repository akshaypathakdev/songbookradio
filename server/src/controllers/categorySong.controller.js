import mongoose from "mongoose";

import {
    categoryExists as checkCategoryExists,
    createMembership,
    deleteMembership,
    findCategoryAndSong,
    findLastSongInCategory,
    findMembership,
    getCategorySongs as fetchCategorySongs,
} from "../repositories/categorySong.repository.js";

// Add an existing song to a category.
export const addSongToCategory = async (req, res) => {
    try {
        const { categoryId, songId } = req.params;

        if (
            !mongoose.isValidObjectId(categoryId) ||
            !mongoose.isValidObjectId(songId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category or song ID.",
            });
        }

        const [category, song] = await findCategoryAndSong(categoryId, songId);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        if (!song) {
            return res.status(404).json({
                success: false,
                message: "Song not found.",
            });
        }

        // Prevent duplicate membership.
        const existingMembership = await findMembership(categoryId, songId);

        if (existingMembership) {
            return res.status(409).json({
                success: false,
                message: "Song already belongs to this category.",
            });
        }

        // Append the song to the end of the category.
        const lastSong = await findLastSongInCategory(categoryId);

        const position = lastSong ? lastSong.position + 1 : 0;

        const categorySong = await createMembership({
            categoryId,
            songId,
            position,
        });

        return res.status(201).json({
            success: true,
            data: categorySong,
            message: "Song added to category successfully.",
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Song already belongs to this category.",
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to add song to category.",
        });
    }
};

// Fetch songs belonging to a category.
export const getCategorySongs = async (req, res) => {
    try {
        const { categoryId } = req.params;

        if (!mongoose.isValidObjectId(categoryId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const categoryExists = await checkCategoryExists(categoryId);

        if (!categoryIsFound) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1,
        );

        const limit = Math.min(
            100,
            Math.max(
                1,
                Number.parseInt(req.query.limit, 10) || 20,
            ),
        );

        const result = await fetchCategorySongs(categoryId, page, limit);

        return res.status(200).json({
            success: true,
            data: {
                pagination: {
                    totalDocs: result.totalDocs,
                    limit: result.limit,
                    page: result.page,
                    totalPages: result.totalPages,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage,
                },
                songs: result.docs,
            },
            message: "Category songs fetched successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch category songs.",
        });
    }
};

// Remove a song from a category.
export const removeSongFromCategory = async (req, res) => {
    try {
        const { categoryId, songId } = req.params;

        if (
            !mongoose.isValidObjectId(categoryId) ||
            !mongoose.isValidObjectId(songId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category or song ID.",
            });
        }

        const categorySong = await deleteMembership(categoryId, songId);

        if (!categorySong) {
            return res.status(404).json({
                success: false,
                message: "Song does not belong to this category.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Song removed from category successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to remove song from category.",
        });
    }
};

