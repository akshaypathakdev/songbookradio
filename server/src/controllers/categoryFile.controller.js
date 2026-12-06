import { pipeline } from "node:stream/promises";

import { getCategoryArtwork as fetchCategoryArtwork } from "../services/categoryFile.service.js";

const streamCategoryArtwork = async (res, artwork) => {
    try {
        res.set({
            "Content-Type": artwork.contentType,
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
        });

        await pipeline(artwork.body, res);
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
        const artwork = await fetchCategoryArtwork(req.params.slug);

        if (!artwork) {
            return res.status(404).json({
                success: false,
                message: "Category artwork not found.",
            });
        }

        if (artwork.type === "invalid-url") {
            return res.status(500).json({
                success: false,
                message: "Invalid artwork URL.",
            });
        }

        if (artwork.type === "redirect") {
            res.set("Cache-Control", "public, max-age=3600");

            return res.redirect(302, artwork.url);
        }

        if (artwork.type === "stream-error") {
            console.error("Failed to stream category artwork:", artwork.error);

            if (res.headersSent) {
                return res.destroy(artwork.error);
            }

            return res.status(500).json({
                success: false,
                message: "Failed to retrieve category artwork.",
            });
        }

        if (artwork.type === "stream") {
            return streamCategoryArtwork(res, artwork);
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
