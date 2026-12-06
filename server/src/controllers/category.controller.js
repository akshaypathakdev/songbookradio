import {
    createCategory as createCategoryService,
    deleteCategory as deleteCategoryService,
    getCategories as getCategoriesService,
    getCategoryBySlug as getCategoryBySlugService,
    updateCategory as updateCategoryService,
} from "../services/category.service.js";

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
    try {
        const category = await createCategoryService({
            body: req.body,
            file: req.file,
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            category,
        });
    } catch (error) {
        return handleError(res, error, "Create category failed:");
    }
};

// Fetch paginated categories with their song counts.
export const getCategories = async (req, res) => {
    try {
        const result = await getCategoriesService(req.validatedQuery);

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
        const category = await getCategoryBySlugService(req.params.slug);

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
    try {
        const category = await updateCategoryService({
            id: req.params.id,
            body: req.body,
            file: req.file,
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            category,
        });
    } catch (error) {
        return handleError(res, error, "Update category failed:");
    }
};

// Delete category
export const deleteCategory = async (req, res) => {
    try {
        const category = await deleteCategoryService(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully.",
        });
    } catch (error) {
        return handleError(res, error, "Delete category failed:");
    }
};
