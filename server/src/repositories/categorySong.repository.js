import mongoose from "mongoose";

import Category from "../models/category.model.js";
import Song from "../models/song.model.js";
import CategorySong from "../models/categorySong.model.js";

export const findCategoryAndSong = async (categoryId, songId) => {
    return Promise.all([
        Category.findById(categoryId),
        Song.findById(songId),
    ]);
};

export const findMembership = async (categoryId, songId) => {
    return CategorySong.exists({
        categoryId,
        songId,
    });
};

export const findLastSongInCategory = async (categoryId) => {
    return CategorySong.findOne({ categoryId })
        .sort({ position: -1 })
        .select("position");
};

export const createMembership = async (membershipData) => {
    return CategorySong.create(membershipData);
};

export const categoryExists = async (categoryId) => {
    return Category.exists({
        _id: categoryId,
    });
};

export const getCategorySongs = async (categoryId, page, limit) => {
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

    return CategorySong.aggregatePaginate(
        aggregate,
        {
            page,
            limit,
        },
    );
};

export const deleteMembership = async (categoryId, songId) => {
    return CategorySong.findOneAndDelete({
        categoryId,
        songId,
    });
};
