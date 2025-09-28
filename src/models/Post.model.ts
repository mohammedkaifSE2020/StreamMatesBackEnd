import mongoose, { Schema, Document, Mongoose } from "mongoose";

export interface IPost extends Document {
    user: mongoose.Types.ObjectId; // Reference to User (who created the post)
    content: string;               // Text content of the post
    images?: string[];             // Optional images (product photos, post pics)
    videos?: string[];             // Optional videos
    likes?: mongoose.Types.ObjectId[]; // Users who liked the post
    comments?: {
        user: mongoose.Types.ObjectId;
        text: string;
        createdAt: Date;
    }[];
    tags?: string[];               // Hashtags, categories
    createdAt: Date;
    updatedAt: Date;
    visibility: "public" | "friends" | "private"; // Control who sees the post
}

const PostSchema: Schema = new Schema(
    {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        content: { type: String, required: true },
        images: [{ type: String }],
        videos: [{ type: String }],
        likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
        comments: [
            {
                user: { type: Schema.Types.ObjectId, ref: "User" },
                text: { type: String, required: true },
                createdAt: { type: Date, default: Date.now },
            },
        ],
        tags: [{ type: String }],
        visibility: {
            type: String,
            enum: ["public", "friends", "private"],
            default: "public",
        },
    },
    { timestamps: true }
);

const Post = mongoose.model("Post", PostSchema);

export default Post;
