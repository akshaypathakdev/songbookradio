import mongoose from "mongoose";

import Category from "../models/category.model.js";
import CategorySong from "../models/categorySong.model.js";

// Generate URL-friendly slug
const generateSlug = (name) => {
    return (
        name
            .normalize("NFC")
            .toLowerCase()
            .trim()
            .replace(/[^\p{L}\p{N}\s-]/gu, "")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-+|-+$/g, "") || "category"
    );
};

// Generate unique slug
export const generateUniqueSlug = async (name, excludeId = null) => {
    const baseSlug = generateSlug(name);
    let slug = baseSlug;
    let counter = 1;

    while (
        await Category.exists({
            slug,
            ...(excludeId && { _id: { $ne: excludeId } }),
        })
    ) {
        slug = `${baseSlug}-${counter++}`;
    }

    return slug;
};

export const createCategory = async (categoryData) => {
    return Category.create(categoryData);
};

export const getCategories = async (search, page, limit) => {
    const pipeline = [];

    // Search categories by name, slug, or description.
    if (search?.trim()) {
        search = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&",
        );

        pipeline.push({
            $match: {
                $or: [
                    { name: { $regex: search, $options: "i" } },
                    { slug: { $regex: search, $options: "i" } },
                    { description: { $regex: search, $options: "i" } },
                ],
            },
        });
    }

    // Count the songs belonging to each category.
    pipeline.push(
        {
            $lookup: {
                from: CategorySong.collection.name,
                localField: "_id",
                foreignField: "categoryId",
                pipeline: [
                    {
                        $count: "count",
                    },
                ],
                as: "songCountData",
            },
        },

        {
            $addFields: {
                songCount: {
                    $ifNull: [
                        {
                            $arrayElemAt: [
                                "$songCountData.count",
                                0,
                            ],
                        },
                        0,
                    ],
                },
            },
        },

        {
            $project: {
                songCountData: 0,
            },
        },

        // Newest categories first.
        {
            $sort: {
                createdAt: -1,
                _id: -1,
            },
        },
    );

    const aggregate = Category.aggregate(pipeline);

    return Category.aggregatePaginate(
        aggregate,
        {
            page,
            limit,
        },
    );
};

export const findCategoryBySlug = async (slug) => {
    return Category.findOne({
        slug,
    });
};

export const findCategoryById = async (id) => {
    return Category.findById(id);
};

export const saveCategory = async (category) => {
    return category.save();
};

export const deleteCategoryWithMemberships = async (id) => {
    const session = await mongoose.startSession();
    let category;

    try {
        // Delete category and memberships atomically
        await session.withTransaction(async () => {
            category = await Category.findById(id).session(session);

            if (!category) {
                return;
            }

            await CategorySong.deleteMany(
                { categoryId: category._id },
                { session }
            );

            await Category.deleteOne(
                { _id: category._id },
                { session }
            );
        });

        return category;
    } finally {
        await session.endSession();
    }
};
