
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

    // Custom Domain
    "https://panchshil-pune.com",
    "https://www.panchshil-pune.com",

    // Current Vercel Production URL
    "https://panchshil-website.vercel.app",

    "https://panchshil-website-bysm0gfy6-kumarcorppune-cloud.vercel.app",

    // Previous Vercel Deployment URL
    "https://panchshil-website-pjvzf4dzh-kumarcorppune-cloud.vercel.app",

    // Local Development
    "http://localhost:3000",
    "http://127.0.0.1:5500"
];

const corsOptions = {

    origin: function (origin, callback) {

        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.error("CORS blocked origin:", origin);

        return callback(
            new Error("Origin not allowed by Panchshil CORS policy")
        );
    },

    methods: ["GET", "POST", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Accept"],

    optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

// =====================================
// BODY PARSING
// =====================================

app.use(express.json({
    limit: "1mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

// =====================================
// HEALTH CHECK
// =====================================

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Panchshil Backend is running successfully!"
    });

});

// =====================================
// ENQUIRY API
// =====================================

app.use("/api/enquiries", enquiryRoutes);

// =====================================
// UNKNOWN ROUTES
// =====================================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: "API route not found."
    });

});

// =====================================
// ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {

    console.error("Server Error:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    const isCorsError =
        error.message.includes("CORS policy");

    res.status(isCorsError ? 403 : 500).json({
        success: false,
        message: isCorsError
            ? "Request origin is not allowed."
            : "Internal server error."
    });

});

// =====================================
// SERVER CONFIGURATION
// =====================================

const PORT = process.env.PORT || 5000;

// =====================================
// START SERVER
// =====================================

async function startServer() {

    try {

        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {

            console.log(
                `Panchshil Backend running on port ${PORT}`
            );

            console.log("MongoDB connection established.");

        });

    } catch (error) {

        console.error(
            "MongoDB / Server Startup Failed:",
            error.message
        );

        process.exit(1);

    }
}

startServer();
