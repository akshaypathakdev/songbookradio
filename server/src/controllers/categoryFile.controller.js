import { pipeline } from "node:stream/promises";

import Category from "../models/category.model.js";
import { getFile } from "../services/b2.service.js";

const streamCategoryArtwork = async (res, category) => {
    try {
        const artwork = category.artwork;

        if (!artwork?.key) {
            return res.status(404).json({
                success: false,
                message: "Category artwork not found.",
            });
        }

        const file = await getFile(artwork.key);

        res.set({
            "Content-Type": artwork.contentType || "image/webp",
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
        });

        await pipeline(file.Body, res);
    } catch (error) {
        console.error("Failed to stream category artwork:", error);

        if (res.headersSent) {
            return res.destroy(error);
        }

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve category artwork.",
        });
    }
};

// Get category artwork
export const getCategoryArtwork = async (req, res) => {
    try {
        const category = await Category.findOne({
            slug: req.params.slug,
        });

        if (!category?.artwork) {
            return res.status(404).json({
                success: false,
                message: "Category artwork not found.",
            });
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
                return res.status(500).json({
                    success: false,
                    message: "Invalid artwork URL.",
                });
            }

            if (!["http:", "https:"].includes(artworkUrl.protocol)) {
                return res.status(500).json({
                    success: false,
                    message: "Invalid artwork URL.",
                });
            }

            res.set("Cache-Control", "public, max-age=3600");

            return res.redirect(302, artworkUrl.href);
        }

        // Uploaded artwork
        if (
            category.artwork.source === "upload" &&
            category.artwork.key
        ) {
            return streamCategoryArtwork(res, category);
        }

        return res.status(404).json({
            success: false,
            message: "Category artwork not found.",
        });
    } catch (error) {
        console.error("Failed to retrieve category artwork:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve category artwork.",
        });
    }
};
