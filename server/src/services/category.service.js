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

// Upload category artwork to B2
const uploadArtwork = async (file, slug) => {
    const extensions = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
    };

    const extension = extensions[file.mimetype];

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

        const externalArtworkUrl = artworkUrl || "";

        const slug = await generateUniqueSlug(name);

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
    return fetchCategories(query.search, query.page, query.limit);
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

        const artworkUrlProvided = artworkUrl !== undefined;

        const externalArtworkUrl = artworkUrl || "";

        // Update metadata
        if (name !== undefined) {
            category.name = name;
            category.slug = await generateUniqueSlug(
                name,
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
