import Category from "../models/category.model.js";

export const findCategoryBySlug = async (slug) => {
    return Category.findOne({
        slug,
    });
};
