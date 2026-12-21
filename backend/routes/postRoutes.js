import express from 'express';
import {
    createPost,
    getAllPosts,
    toggleLike,
    addComment,
    deletePost,
} from '../controllers/postController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';


const router = express.Router();

router.get("/", getAllPosts);
router.post("/", authMiddleware, upload.single("image"), createPost);
router.post("/:id/like", authMiddleware, toggleLike);
router.post("/:id/comments", authMiddleware, addComment);
router.delete("/:id", authMiddleware, deletePost);

export default router;