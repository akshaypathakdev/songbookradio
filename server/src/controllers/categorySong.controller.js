import mongoose from "mongoose";

import Category from "../models/category.model.js";
import Song from "../models/song.model.js";
import CategorySong from "../models/categorySong.model.js";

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

        const [category, song] = await Promise.all([
            Category.findById(categoryId),
            Song.findById(songId),
        ]);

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
        const existingMembership = await CategorySong.exists({
            categoryId,
            songId,
        });

        if (existingMembership) {
            return res.status(409).json({
                success: false,
                message: "Song already belongs to this category.",
            });
        }

        // Append the song to the end of the category.
        const lastSong = await CategorySong.findOne({ categoryId })
            .sort({ position: -1 })
            .select("position");

        const position = lastSong ? lastSong.position + 1 : 0;

        const categorySong = await CategorySong.create({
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

        const categoryExists = await Category.exists({
            _id: categoryId,
        });

        if (!categoryExists) {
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

        const aggregate = CategorySong.aggregate([
            {
                $match: {
                    categoryId: new mongoose.Types.ObjectId(categoryId),
                },
            },

            // Preserve the category's custom song order.
            {
                $sort: {
                    position: 1,
                    _id: 1,
                },
            },

            // Join the actual Song documents.
            {
                $lookup: {
                    from: Song.collection.name,
                    localField: "songId",
                    foreignField: "_id",
                    as: "song",
                },
            },

            {
                $unwind: "$song",
            },

            // Exclude lyrics from the listing response.
            {
                $project: {
                    _id: 0,
                    position: 1,
                    song: {
                        _id: "$song._id",
                        title: "$song.title",
                        slug: "$song.slug",
                        language: "$song.language",
                        albumOrMovie: "$song.albumOrMovie",
                        musicDirector: "$song.musicDirector",
                        singers: "$song.singers",
                        artwork: "$song.artwork",
                        lyricist: "$song.lyricist",
                        createdAt: "$song.createdAt",
                        updatedAt: "$song.updatedAt",
                    },
                },
            },
        ]);

        const result = await CategorySong.aggregatePaginate(
            aggregate,
            {
                page,
                limit,
            },
        );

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

        const categorySong = await CategorySong.findOneAndDelete({
            categoryId,
            songId,
        });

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

