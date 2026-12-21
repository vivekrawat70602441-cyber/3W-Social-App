import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected");
    } catch {
        console.error("MongoDB connection failed. Check MONGO_URI and database network access.");
        process.exit(1);
    }
};

export default connectDB;