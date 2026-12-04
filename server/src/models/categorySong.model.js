import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const categorySongSchema = new mongoose.Schema(
    {
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },

        songId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Song",
            required: true,
        },

        position: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate songs within a category.
categorySongSchema.index(
    { categoryId: 1, songId: 1 },
    { unique: true }
);

// Retrieve category songs in their specified order.
categorySongSchema.index({
    categoryId: 1,
    position: 1,
});

// Find all category memberships for a song.
categorySongSchema.index({
    songId: 1,
});

categorySongSchema.plugin(mongooseAggregatePaginate);

const CategorySong = mongoose.model(
    "CategorySong",
    categorySongSchema
);

export default CategorySong;
