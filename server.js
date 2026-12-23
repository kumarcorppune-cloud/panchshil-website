
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// =====================================
// IMPORT CONFIGURATION AND ROUTES
// =====================================

const connectDB = require("./config/db");
const enquiryRoutes = require("./routes/enquiryRoutes");

const app = express();

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
    "https://panchshil-website.vercel.app",
    "https://panchshil-website-pjvzf4dzh-kumarcorppune-cloud.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:5500"
];

app.use(cors({
    origin: function (origin, callback) {

        // Allow requests without an Origin header
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Not allowed by CORS")
        );
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept"]
}));

// =====================================
// BODY PARSING MIDDLEWARE
// =====================================

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

// =====================================
// ENQUIRY API ROUTES
// =====================================

app.use("/api/enquiries", enquiryRoutes);

// =====================================
// HEALTH CHECK ROUTE
// =====================================

app.get("/", (req, res) => {

    res.status(200).json({

        success: true,

        message: "Panchshil Backend is running successfully!"

    });

});

// =====================================
// SERVER CONFIGURATION
// =====================================

const PORT = process.env.PORT || 5000;

// =====================================
// START SERVER AFTER DATABASE CONNECTION
// =====================================

const startServer = async () => {

    try {

        await connectDB();

        app.listen(PORT, () => {

            console.log(
                `Panchshil Backend running on port ${PORT}`
            );

        });

    } catch (error) {

        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);

    }

};

startServer();
