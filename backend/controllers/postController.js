import Post from '../models/Post.js';
import cloudinary from '../config/cloudinary.js';

export const createPost = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text?.trim() && !req.file) {
            return res.status(400).json({
                success: false,
                message: "Post must contain text or an image.",
            });
        }

        let imageUrl = "";

        if (req.file) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { folder: "3w-social-posts" },
                    (error, uploadedImage) => {
                        if (error) {
                            reject(error);
                        } else {
                            resolve(uploadedImage);
                        }
                    }
                );
                stream.end(req.file.buffer);
            });
            imageUrl = result.secure_url;
        }

        const post = await Post.create({
            user: req.user._id,
            text: text?.trim() || "",
            image: imageUrl,
        });


        await post.populate("user", "username");

        return res.status(201).json({
            message: "Post created successfully",
            post,
        });
    } catch (error) {
        console.error("Create Post Error:", error.message);

        return res.status(500).json({
            message: "Failed to create post",
        });
    }
};

export const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate("user", "username")
            .populate("likes", "username")
            .populate("comments.user", "username")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalPosts: posts.length,
            posts,
        });
    } catch (error) {
        console.error("Get Posts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch posts",
        });
    }
};

export const toggleLike = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found",
            });
        }

        const alreadyLiked = post.likes.some(
            (likedUserId) => likedUserId.toString() === userId.toString()
        );

        if (alreadyLiked) {
            post.likes.pull(userId);
        } else {
            post.likes.addToSet(userId);
        }

        await post.save();

        return res.status(200).json({
            success: true,
            message: alreadyLiked ? "Post unliked" : "Post liked",
            totalLikes: post.likes.length,
            isLiked: !alreadyLiked,
        });
    } catch (error) {
        console.error("Toggle Like Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to like/unlike post",
        });
    }
};

export const addComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot be empty",
            });
        }

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found",
            });
        }

        post.comments.push({
            user: req.user._id,
            text: text.trim(),
        });

        await post.save();

        const updatedPost = await Post.findById(id)
            .populate("comments.user", "username");

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comments: updatedPost.comments,
            totalComments: updatedPost.comments.length,
        });
    } catch (error) {
        console.error("Add Comment Error:", error);

        return res.status(500).json({
            sucess: false,
            message: "Failed to add comment",
        });
    }
};

export const deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found",
            });
        }

        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own posts",
            });
        }

        await post.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Post deleted successfully",
        });
    } catch (error) {
        console.error("Delete Post Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete post",
        });
    }
};