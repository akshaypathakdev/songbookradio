import mongoose from "mongoose";

import {
    addSongToCategory as addSong,
    getCategorySongs as fetchCategorySongs,
    removeSongFromCategory as removeSong,
} from "../services/categorySong.service.js";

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

        const result = await addSong(categoryId, songId);

        if (result.error === "category-not-found") {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        if (result.error === "song-not-found") {
            return res.status(404).json({
                success: false,
                message: "Song not found.",
            });
        }

        if (result.error === "membership-exists") {
            return res.status(409).json({
                success: false,
                message: "Song already belongs to this category.",
            });
        }

        return res.status(201).json({
            success: true,
            data: result.categorySong,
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

        const result = await fetchCategorySongs(categoryId, req.query);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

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

        const categorySong = await removeSong(categoryId, songId);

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

