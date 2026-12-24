
const express = require("express");
const router = express.Router();
const Enquiry = require("../models/Enquiry");

// =====================================
// CONFIGURATION
// =====================================

const COOLDOWN_DAYS = 30;
const COOLDOWN_MS = COOLDOWN_DAYS * 24 * 60 * 60 * 1000;

const ALLOWED_PROJECTS = [
    "YOO Villas",
    "57 Avenue"
];

// =====================================
// RESEND EMAIL CONFIGURATION
// =====================================

async function sendAdminEmail({
    adminEmail,
    customerEmail,
    emailBody
}) {

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
        throw new Error("RESEND_API_KEY is missing.");
    }

    const fromEmail =
        process.env.RESEND_FROM_EMAIL ||
        "onboarding@resend.dev";

    const response = await fetch(
        "https://api.resend.com/emails",
        {
            method: "POST",

            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                from: `Panchshil Website <${fromEmail}>`,

                to: [adminEmail],

                subject: "NEW CUSTOMER ENQUIRY",

                text: emailBody,

                reply_to: customerEmail

            }),

            signal: AbortSignal.timeout(15000)
        }
    );

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {

        console.error(
            "RESEND API ERROR:",
            response.status,
            result
        );

        throw new Error(
            result.message ||
            `Resend API failed with status ${response.status}`
        );
    }

    return result;
}

// =====================================
// GENERATE UNIQUE ENQUIRY COUPON
// =====================================

async function generateCouponCode() {

    const now = new Date();

    const datePart =
        String(now.getFullYear()).slice(-2) +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0");

    for (let attempt = 0; attempt < 100; attempt++) {

        const number = String(
            Math.floor(1000 + Math.random() * 9000)
        );

        const couponCode = `PWC${datePart}-${number}`;

        const existing = await Enquiry.findOne({
            couponCode
        });

        if (!existing) {
            return couponCode;
        }
    }

    throw new Error("Unable to generate unique coupon code.");
}

// =====================================
// SUBMIT ENQUIRY
// =====================================

router.post("/", async (req, res) => {

    try {

        const {
            name,
            phone,
            email,
            projects,
            message,
            enquirySource
        } = req.body || {};

        // =====================================
        // REQUIRED FIELD VALIDATION
        // =====================================

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof phone !== "string" ||
            typeof email !== "string" ||
            !email.trim() ||
            !projects
        ) {

            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        const customerName = name.trim();
        const customerPhone = phone.replace(/\D/g, "");
        const customerEmail = email.trim().toLowerCase();

        // =====================================
        // NAME VALIDATION
        // =====================================

        if (
            customerName.length < 2 ||
            customerName.length > 60
        ) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid name."
            });
        }

        // =====================================
        // PHONE VALIDATION
        // =====================================

        if (!/^[6-9][0-9]{9}$/.test(customerPhone)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number."
            });
        }

        // =====================================
        // EMAIL VALIDATION
        // =====================================

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (!emailPattern.test(customerEmail)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // =====================================
        // PROJECT VALIDATION
        // =====================================

        const selectedProjects = Array.isArray(projects)
            ? [...new Set(projects)]
            : [projects];

        const normalizedProjects = selectedProjects.map(project => {

            if (
                typeof project === "string" &&
                project.trim().toLowerCase() === "yo villas"
            ) {
                return "YOO Villas";
            }

            return typeof project === "string"
                ? project.trim()
                : project;
        });

        if (
            normalizedProjects.length === 0 ||
            normalizedProjects.some(project =>
                typeof project !== "string" ||
                !ALLOWED_PROJECTS.includes(project)
            )
        ) {

            return res.status(400).json({
                success: false,
                message: "Please select a valid project."
            });
        }

        // =====================================
        // CHECK RESEND CONFIGURATION
        // =====================================

        if (!process.env.RESEND_API_KEY) {

            console.error("RESEND_API_KEY is missing.");

            return res.status(503).json({
                success: false,
                message: "Email service is temporarily unavailable. Please try again later."
            });
        }

        // =====================================
        // CHECK ADMIN EMAIL
        // =====================================

        const adminEmail =
            process.env.ADMIN_EMAIL ||
            "kumarcorppune@gmail.com";

        // =====================================
        // 30 DAYS BACKEND COOLDOWN
        // =====================================

        const thirtyDaysAgo = new Date(
            Date.now() - COOLDOWN_MS
        );

        const existingEnquiry = await Enquiry.findOne({
            createdAt: {
                $gte: thirtyDaysAgo
            },
            $or: [
                { phone: customerPhone },
                { email: customerEmail }
            ]
        }).lean();

        if (existingEnquiry) {

            const phoneAlreadyUsed =
                existingEnquiry.phone === customerPhone;

            return res.status(429).json({
                success: false,
                message: phoneAlreadyUsed
                    ? "This mobile number has already been used. Please try again after 30 days."
                    : "This email address has already been used. Please try again after 30 days."
            });
        }

        // =====================================
        // GENERATE COUPON
        // =====================================

        const couponCode = await generateCouponCode();

        // =====================================
        // PREPARE ENQUIRY DETAILS
        // =====================================

        const customerMessage =
            typeof message === "string" && message.trim()
                ? message.trim()
                : "The customer is interested in the selected project(s).";

        const source =
            typeof enquirySource === "string" &&
            enquirySource.trim()
                ? enquirySource.trim()
                : "Main Panchshil Website";

        // =====================================
        // PREPARE ADMIN EMAIL
        // =====================================

        const emailBody =

            `Enquiry Coupon Code: ${couponCode}\n\n` +

            `Name: ${customerName}\n\n` +

            `Mobile Number: ${customerPhone}\n\n` +

            `Email Address: ${customerEmail}\n\n` +

            `Project Name: ${normalizedProjects.join(", ")}\n\n` +

            `Enquiry Source: ${source}\n\n` +

            `Customer Message:\n\n${customerMessage}\n\n` +

            `Please contact the customer`;

        // =====================================
        // SEND ADMIN EMAIL USING RESEND API
        // =====================================

        try {

            const emailResult = await sendAdminEmail({
                adminEmail,
                customerEmail,
                emailBody
            });

            console.log(
                "Resend email sent successfully:",
                emailResult.id
            );

        } catch (emailError) {

            console.error(
                "RESEND SEND ERROR:",
                emailError.message
            );

            return res.status(502).json({
                success: false,
                message: "Email notification could not be sent. Please try again later."
            });
        }

        // =====================================
        // SAVE ENQUIRY IN MONGODB
        // ONLY AFTER EMAIL SUCCESS
        // =====================================

        const newEnquiry = new Enquiry({

            couponCode,

            name: customerName,

            phone: customerPhone,

            email: customerEmail,

            projects: normalizedProjects,

            message: customerMessage,

            enquirySource: source

        });

        await newEnquiry.save();

        console.log(
            "Enquiry saved successfully:",
            couponCode
        );

        // =====================================
        // SUCCESS RESPONSE
        // =====================================

        return res.status(201).json({

            success: true,

            message: "Your enquiry has been submitted successfully."

        });

    } catch (error) {

        console.error(
            "ENQUIRY BACKEND ERROR:",
            error.code || "UNKNOWN",
            error.message
        );

        return res.status(500).json({

            success: false,

            message: "Something went wrong while processing your enquiry. Please try again."

        });

    }

});

module.exports = router;
