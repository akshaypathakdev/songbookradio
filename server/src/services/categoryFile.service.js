import { findCategoryBySlug } from "../repositories/categoryFile.repository.js";
import { getFile } from "./b2.service.js";

// Get category artwork
export const getCategoryArtwork = async (slug) => {
    const category = await findCategoryBySlug(slug);

    if (!category?.artwork) {
        return null;
    }

    // External artwork
    if (
        category.artwork.source === "external" &&
        category.artwork.url
    ) {
        let artworkUrl;

        try {
            artworkUrl = new URL(category.artwork.url);
        } catch {
            return {
                type: "invalid-url",
            };
        }

        if (!["http:", "https:"].includes(artworkUrl.protocol)) {
            return {
                type: "invalid-url",
            };
        }

        return {
            type: "redirect",
            url: artworkUrl.href,
        };
    }

    // Uploaded artwork
    if (
        category.artwork.source === "upload" &&
        category.artwork.key
    ) {
        let file;

        try {
            file = await getFile(category.artwork.key);
        } catch (error) {
            return {
                type: "stream-error",
                error,
            };
        }

        return {
            type: "stream",
            body: file.Body,
            contentType: category.artwork.contentType || "image/webp",
        };
    }

    return null;
};
