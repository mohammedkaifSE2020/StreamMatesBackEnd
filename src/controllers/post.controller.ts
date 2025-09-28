import Post from "../models/Post.model.js";
import User from "../models/User.model.js";

export async function createPost(req: any, res: any) {
    try {
        const userId = req.user.id;
        let images: string[] = [];
        let videos: string[] = [];
        //get content from req.body
        const { content } = req.body;

        //validate content must be string
        const trimmedContent = content.trim();

        if (trimmedContent.length === 0) {
            return res.status(400).json({ success: false, message: "Content cannot be empty" });
        }

        if (trimmedContent.length > 500) {
            return res.status(400).json({ success: false, message: "Content cannot exceed 500 characters" });
        }


        //check if req.body contains photos or videos url 
        if (req.body.images) {
            if (!Array.isArray(req.body.images) || !req.body.images.every((img: any) => typeof img === "string")) {
                return res.status(400).json({ success: false, message: "Images must be an array of strings" });
            }
            images = req.body.images;
        }

        if (req.body.videos) {
            if (!Array.isArray(req.body.videos) || !req.body.videos.every((vid: any) => typeof vid === "string")) {
                return res.status(400).json({ success: false, message: "Videos must be an array of strings" });
            }
            videos = req.body.videos;
        }


        //create post 
        const post = await Post.create({
            user: userId,
            content,
            images,
            videos
        })

        res.status(201).json({ success: true, post: post, message: "post successfully created" });
    } catch (error) {
        console.log("Error in creating Post", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

// Anyone can like/unlike/comment
export async function updatePostInteractions(req: any, res: any) {
    try {
        const userId = req.user.id;
        const { postId } = req.params;
        const { like, comment } = req.body;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        // Handle like/unlike
        if (typeof like === "boolean") {
            const likes = post.likes as string[];
            if (like && !likes.includes(userId)) {
                likes.push(userId);
            } else if (!like) {
                post.likes = likes.filter((id) => id.toString() !== userId);
            }
            post.likes = likes;
        }

        // Handle comment
        if (comment && typeof comment === "string" && comment.trim().length > 0) {
            (post.comments as Array<any>).push({
                user: userId,
                text: comment.trim(),
                createdAt: new Date(),
            });
        }

        const updatedPost = await post.save();
        res.status(200).json({ success: true, post: updatedPost, message: "Post interactions updated successfully" });
    } catch (error) {
        console.error("Error in updatePostInteractions:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

// Only owner can edit post details
export async function updatePostContent(req: any, res: any) {
    try {
        const userId = req.user.id;
        const { postId } = req.params;
        const { content, images, videos, tags, visibility } = req.body;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        // check ownership
        if ((post.user as string).toString() !== userId) {
            return res.status(403).json({ success: false, message: "Forbidden: You can only edit your own posts" });
        }

        // update fields
        if (content && typeof content === "string") post.content = content.trim();
        if (images && Array.isArray(images)) post.images = images;
        if (videos && Array.isArray(videos)) post.videos = videos;
        if (tags && Array.isArray(tags)) post.tags = tags.map((t: string) => t.toLowerCase());
        if (visibility && ["public", "friends", "private"].includes(visibility)) {
            post.visibility = visibility;
        }

        const updatedPost = await post.save();
        res.status(200).json({ success: true, post: updatedPost, message: "Post content updated successfully" });
    } catch (error) {
        console.error("Error in updatePostContent:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

// Get all posts by a specific user
export async function getPostsByUser(req: any, res: any) {
    try {
        const { userId } = req.params;

        // Validate input
        if (!userId) {
            return res.status(400).json({ success: false, message: "User ID is required" });
        }

        // Fetch posts
        const posts = await Post.find({ user: userId })
            .populate("user", "fullName profilePic") // populate user details
            .populate("comments.user", "fullName profilePic") // populate comment authors
            .sort({ createdAt: -1 }); // latest first

        res.status(200).json({
            success: true,
            count: posts.length,
            posts,
        });
    } catch (error) {
        console.error("Error in getPostsByUser:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}
