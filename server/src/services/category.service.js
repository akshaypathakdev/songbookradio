import { randomUUID } from "node:crypto";

import {
    createCategory as saveNewCategory,
    deleteCategoryWithMemberships,
    findCategoryById,
    findCategoryBySlug,
    generateUniqueSlug,
    getCategories as fetchCategories,
    saveCategory,
} from "../repositories/category.repository.js";
import { deleteFile, uploadFile } from "./b2.service.js";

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

export const createCategory = async ({ body, file }) => {
    let uploadedKey;

    try {
        const { name, description, artworkUrl } = body;

        if (!validateName(name)) {
            const error = new Error("Category name is required.");
            error.statusCode = 400;
            throw error;
        }

        const artworkUrlProvided = artworkUrl !== undefined;

        if (
            artworkUrlProvided &&
            typeof artworkUrl !== "string"
        ) {
            const error = new Error("Artwork URL must be a string.");
            error.statusCode = 400;
            throw error;
        }

        const externalArtworkUrl = artworkUrl?.trim() || "";

        if (file && externalArtworkUrl) {
            const error = new Error(
                "Provide either an artwork upload or an artwork URL, not both.",
            );
            error.statusCode = 400;
            throw error;
        }

        if (externalArtworkUrl && !isValidArtworkUrl(externalArtworkUrl)) {
            const error = new Error(
                "Please provide a valid HTTP or HTTPS artwork URL.",
            );
            error.statusCode = 400;
            throw error;
        }

        const slug = await generateUniqueSlug(name.trim());

        let artworkData;

        if (file) {
            artworkData = await uploadArtwork(file, slug);
            uploadedKey = artworkData.key;
        } else if (externalArtworkUrl) {
            artworkData = {
                source: "external",
                url: externalArtworkUrl,
            };
        }

        return await saveNewCategory({
            name,
            slug,
            description,
            artwork: artworkData,
        });
    } catch (error) {
        await cleanupFiles([uploadedKey]);
        throw error;
    }
};

// Fetch paginated categories with their song counts.
export const getCategories = async (query) => {
    const page = Math.max(
        1,
        Number.parseInt(query.page, 10) || 1,
    );

    const limit = Math.min(
        100,
        Math.max(
            1,
            Number.parseInt(query.limit, 10) || 10,
        ),
    );

    return fetchCategories(query.search, page, limit);
};

// Get category by slug
export const getCategoryBySlug = async (slug) => {
    return findCategoryBySlug(slug);
};

// Update category
export const updateCategory = async ({ id, body, file }) => {
    const uploadedKeys = [];

    try {
        const category = await findCategoryById(id);

        if (!category) {
            return category;
        }

        const { name, description, artworkUrl, removeArtwork } = body;

        // Validate input before uploading anything to B2

        if (name !== undefined && !validateName(name)) {
            const error = new Error("Category name cannot be empty.");
            error.statusCode = 400;
            throw error;
        }

        const artworkUrlProvided = artworkUrl !== undefined;

        if (
            artworkUrlProvided &&
            typeof artworkUrl !== "string"
        ) {
            const error = new Error("Artwork URL must be a string.");
            error.statusCode = 400;
            throw error;
        }

        const externalArtworkUrl = artworkUrl?.trim() || "";

        if (file && artworkUrlProvided && externalArtworkUrl) {
            const error = new Error(
                "Provide either an artwork upload or an artwork URL, not both.",
            );
            error.statusCode = 400;
            throw error;
        }

        if (
            artworkUrlProvided &&
            externalArtworkUrl &&
            !isValidArtworkUrl(externalArtworkUrl)
        ) {
            const error = new Error(
                "Please provide a valid HTTP or HTTPS artwork URL.",
            );
            error.statusCode = 400;
            throw error;
        }

        if (
            removeArtwork !== undefined &&
            !["true", "false"].includes(removeArtwork)
        ) {
            const error = new Error("Invalid removeArtwork value.");
            error.statusCode = 400;
            throw error;
        }

        if (
            removeArtwork === "true" &&
            (file || (artworkUrlProvided && externalArtworkUrl))
        ) {
            const error = new Error(
                "Artwork removal cannot be combined with new artwork.",
            );
            error.statusCode = 400;
            throw error;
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
        if (file) {
            const newArtwork = await uploadArtwork(file, category.slug);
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

        await saveCategory(category);

        // Delete old artwork only after the database update succeeds
        await cleanupFiles(oldKeys);

        return category;
    } catch (error) {
        await cleanupFiles(uploadedKeys);
        throw error;
    }
};

// Delete category
export const deleteCategory = async (id) => {
    const category = await deleteCategoryWithMemberships(id);

    if (category) {
        // Delete artwork after the database transaction succeeds
        await cleanupFiles([category.artwork?.key]);
    }

    return category;
};
