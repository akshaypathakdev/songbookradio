import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

import Category from "../models/category.model.js";
import CategorySong from "../models/categorySong.model.js";
import { uploadFile, deleteFile } from "../services/b2.service.js";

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
const generateUniqueSlug = async (name, excludeId = null) => {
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

// Escape special regex characters
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Validate category name
const validateName = (name) => {
    return typeof name === "string" && name.trim().length > 0;
};

// Validate external artwork URL
const isValidArtworkUrl = (value) => {
    try {
        const url = new URL(value);

        return (
            ["http:", "https:"].includes(url.protocol) &&
            !url.username &&
            !url.password
        );
    } catch {
        return false;
    }
};

// Upload category artwork to B2
const uploadArtwork = async (file, slug) => {
    const extensions = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
    };

    const extension = extensions[file.mimetype];

    if (!extension) {
        const error = new Error("Unsupported artwork format.");
        error.statusCode = 400;
        throw error;
    }

    const key = `categories/${slug}/artwork-${randomUUID()}${extension}`;

    await uploadFile({
        key,
        body: file.buffer,
        contentType: file.mimetype,
    });

    return {
        source: "upload",
        key,
        contentType: file.mimetype,
    };
};

// Safely delete old B2 files
const cleanupFiles = async (keys) => {
    for (const key of keys) {
        if (!key) continue;

        try {
            await deleteFile(key);
        } catch (error) {
            console.error(`Failed to delete B2 file ${key}:`, error.message);
        }
    }
};

// Handle common errors
const handleError = (res, error, message) => {
    console.error(message, error);

    if (error.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid category data.",
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "A category with this unique value already exists.",
        });
    }

    return res.status(500).json({
        success: false,
        message: "An unexpected server error occurred.",
    });
};

// Create category
export const createCategory = async (req, res) => {
    let uploadedKey;

    try {
        const { name, description, artworkUrl } = req.body;

        if (!validateName(name)) {
            return res.status(400).json({
                success: false,
                message: "Category name is required.",
            });
        }

        const artworkUrlProvided = artworkUrl !== undefined;

        if (
            artworkUrlProvided &&
            typeof artworkUrl !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Artwork URL must be a string.",
            });
        }

        const externalArtworkUrl = artworkUrl?.trim() || "";

        if (req.file && externalArtworkUrl) {
            return res.status(400).json({
                success: false,
                message:
                    "Provide either an artwork upload or an artwork URL, not both.",
            });
        }

        if (externalArtworkUrl && !isValidArtworkUrl(externalArtworkUrl)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid HTTP or HTTPS artwork URL.",
            });
        }

        const slug = await generateUniqueSlug(name.trim());

        let artworkData;

        if (req.file) {
            artworkData = await uploadArtwork(req.file, slug);
            uploadedKey = artworkData.key;
        } else if (externalArtworkUrl) {
            artworkData = {
                source: "external",
                url: externalArtworkUrl,
            };
        }

        const category = await Category.create({
            name,
            slug,
            description,
            artwork: artworkData,
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            category,
        });
    } catch (error) {
        await cleanupFiles([uploadedKey]);
        return handleError(res, error, "Create category failed:");
    }
};

// Fetch paginated categories with their song counts.
export const getCategories = async (req, res) => {
    try {
        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1,
        );

        const limit = Math.min(
            100,
            Math.max(
                1,
                Number.parseInt(req.query.limit, 10) || 10,
            ),
        );

        const pipeline = [];

        // Search categories by name, slug, or description.
        if (req.query.search?.trim()) {
            const search = req.query.search.trim().replace(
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

        const result = await Category.aggregatePaginate(
            aggregate,
            {
                page,
                limit,
            },
        );

        return res.status(200).json({
            success: true,
            pagination: {
                totalDocs: result.totalDocs,
                limit: result.limit,
                page: result.page,
                totalPages: result.totalPages,
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage,
            },
            categories: result.docs,
            message: "Categories fetched successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch categories.",
        });
    }
};

// Get category by slug
export const getCategoryBySlug = async (req, res) => {
    try {
        const category = await Category.findOne({
            slug: req.params.slug,
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            category,
        });
    } catch (error) {
        return handleError(res, error, "Fetch category failed:");
    }
};

// Update category
export const updateCategory = async (req, res) => {
    const uploadedKeys = [];

    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const { name, description, artworkUrl, removeArtwork } = req.body;

        // Validate input before uploading anything to B2

        if (name !== undefined && !validateName(name)) {
            return res.status(400).json({
                success: false,
                message: "Category name cannot be empty.",
            });
        }

        const artworkUrlProvided = artworkUrl !== undefined;

        if (
            artworkUrlProvided &&
            typeof artworkUrl !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Artwork URL must be a string.",
            });
        }

        const externalArtworkUrl = artworkUrl?.trim() || "";

        if (req.file && artworkUrlProvided && externalArtworkUrl) {
            return res.status(400).json({
                success: false,
                message:
                    "Provide either an artwork upload or an artwork URL, not both.",
            });
        }

        if (
            artworkUrlProvided &&
            externalArtworkUrl &&
            !isValidArtworkUrl(externalArtworkUrl)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid HTTP or HTTPS artwork URL.",
            });
        }

        if (
            removeArtwork !== undefined &&
            !["true", "false"].includes(removeArtwork)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid removeArtwork value.",
            });
        }

        if (
            removeArtwork === "true" &&
            (req.file || (artworkUrlProvided && externalArtworkUrl))
        ) {
            return res.status(400).json({
                success: false,
                message: "Artwork removal cannot be combined with new artwork.",
            });
        }

        // Update metadata
        if (name !== undefined) {
            category.name = name.trim();
            category.slug = await generateUniqueSlug(
                name.trim(),
                category._id
            );
        }

        if (description !== undefined) {
            category.description = description;
        }

        const oldKeys = [];
        const oldArtworkKey = category.artwork?.key;

        // Update artwork
        if (req.file) {
            const newArtwork = await uploadArtwork(req.file, category.slug);
            uploadedKeys.push(newArtwork.key);

            if (oldArtworkKey) {
                oldKeys.push(oldArtworkKey);
            }

            category.artwork = newArtwork;
        } else if (artworkUrlProvided) {
            if (oldArtworkKey) {
                oldKeys.push(oldArtworkKey);
            }

            category.artwork = externalArtworkUrl
                ? {
                    source: "external",
                    url: externalArtworkUrl,
                }
                : undefined;
        } else if (removeArtwork === "true") {
            if (oldArtworkKey) {
                oldKeys.push(oldArtworkKey);
            }

            category.artwork = undefined;
        }

        await category.save();

        // Delete old artwork only after the database update succeeds
        await cleanupFiles(oldKeys);

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            category,
        });
    } catch (error) {
        await cleanupFiles(uploadedKeys);
        return handleError(res, error, "Update category failed:");
    }
};

// Delete category
export const deleteCategory = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        let category;

        // Delete category and memberships atomically
        await session.withTransaction(async () => {
            category = await Category.findById(req.params.id).session(session);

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

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        // Delete artwork after the database transaction succeeds
        await cleanupFiles([category.artwork?.key]);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully.",
        });
    } catch (error) {
        return handleError(res, error, "Delete category failed:");
    } finally {
        await session.endSession();
    }
};
