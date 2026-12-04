import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 100,
        },

        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500,
        },

        artwork: {
            source: {
                type: String,
                enum: ["upload", "external"],
            },

            key: {
                type: String,
                trim: true,
            },

            url: {
                type: String,
                trim: true,
            },

            contentType: {
                type: String,
                default: "image/webp",
            },
        },
    },
    {
        timestamps: true,
    }
);

categorySchema.plugin(mongooseAggregatePaginate);

const Category = mongoose.model("Category", categorySchema);

export default Category;