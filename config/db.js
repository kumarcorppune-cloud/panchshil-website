
const mongoose = require("mongoose");

const connectDB = async () => {

    try {

        const mongoURI = process.env.MONGODB_URI;

        if (!mongoURI) {
            throw new Error("MONGODB_URI is missing in environment variables.");
        }

        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });

        console.log("MongoDB Connected Successfully");
        console.log("Connected Database:", mongoose.connection.name);

    } catch (error) {

        console.error(
            "MongoDB Connection Failed:",
            error.message
        );

        throw error;
    }
};

module.exports = connectDB;
