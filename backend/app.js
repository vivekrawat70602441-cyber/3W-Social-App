import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
    cors({
        origin: process.env.FRONTEND_URL,
        credentials: true,
    })
);

app.use('/api/auth', authRoutes);
app.use("/api/posts", postRoutes);

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: "3W Social App Backend is running!",
    });
});

export default app;