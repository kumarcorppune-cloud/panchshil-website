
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

const CUSTOMER_SUCCESS_MESSAGE =
    "Thank you! Your enquiry has been submitted successfully.";

const CUSTOMER_ERROR_MESSAGE =
    "We couldn't submit your enquiry right now. Please try again later.";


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
// FORMAT: PWCYYMMDD-0000
// INDIA DATE
// =====================================

async function generateCouponCode() {

    const dateParts = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        year: "2-digit",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const dateValues = {};

    for (const part of dateParts) {

        if (part.type !== "literal") {
            dateValues[part.type] = part.value;
        }
    }

    const datePart =
        dateValues.year +
        dateValues.month +
        dateValues.day;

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
// NORMALIZE AND VALIDATE PROJECTS
// =====================================

function normalizeProjects(projects) {

    const selectedProjects = Array.isArray(projects)
        ? projects
        : [projects];

    const normalizedProjects = selectedProjects.map(project => {

        if (typeof project !== "string") {
            return null;
        }

        const cleanProject = project.trim();

        if (cleanProject.toLowerCase() === "yo villas") {
            return "YOO Villas";
        }

        return cleanProject;
    });

    // Remove duplicates AFTER normalization.
    return [...new Set(normalizedProjects)];
}


// =====================================
// SUBMIT ENQUIRY
// =====================================

router.post("/", async (req, res) => {

    let savedEnquiry = null;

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
            typeof phone !== "string" ||
            typeof email !== "string" ||
            !Array.isArray(projects) ||
            projects.length === 0
        ) {

            return res.status(400).json({
                success: false,
                message: CUSTOMER_ERROR_MESSAGE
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
            customerName.length > 60 ||
            !/^[\p{L}][\p{L}\s.'-]{1,59}$/u.test(customerName)
        ) {

            return res.status(400).json({
                success: false,
                message: CUSTOMER_ERROR_MESSAGE
            });
        }


        // =====================================
        // PHONE VALIDATION
        // =====================================

        if (!/^[6-9][0-9]{9}$/.test(customerPhone)) {

            return res.status(400).json({
                success: false,
                message: CUSTOMER_ERROR_MESSAGE
            });
        }


        // =====================================
        // EMAIL VALIDATION
        // =====================================

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (!emailPattern.test(customerEmail)) {

            return res.status(400).json({
                success: false,
                message: CUSTOMER_ERROR_MESSAGE
            });
        }


        // =====================================
        // PROJECT VALIDATION
        // =====================================

        const normalizedProjects = normalizeProjects(projects);

        if (
            normalizedProjects.length === 0 ||
            normalizedProjects.some(project =>
                !ALLOWED_PROJECTS.includes(project)
            )
        ) {

            return res.status(400).json({
                success: false,
                message: CUSTOMER_ERROR_MESSAGE
            });
        }


        // =====================================
        // CHECK RESEND CONFIGURATION
        // =====================================

        if (!process.env.RESEND_API_KEY) {

            console.error("RESEND_API_KEY is missing.");

            return res.status(503).json({
                success: false,
                message: CUSTOMER_ERROR_MESSAGE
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
                message: CUSTOMER_ERROR_MESSAGE
            });
        }


        // =====================================
        // GENERATE COUPON
        // =====================================

        const couponCode = await generateCouponCode();


        // =====================================
        // PREPARE DATABASE DETAILS
        // =====================================

        const customerMessage =
            typeof message === "string" && message.trim()
                ? message.trim().slice(0, 1000)
                : "The customer is interested in the selected project(s).";

        const source =
            typeof enquirySource === "string" &&
            enquirySource.trim()
                ? enquirySource.trim().slice(0, 100)
                : "Main Panchshil Website";


        // =====================================
        // PROJECT DETAIL FOR ADMIN EMAIL
        // =====================================

        const projectDetail =
            normalizedProjects.length === 2
                ? "Both"
                : normalizedProjects[0];


        // =====================================
        // PREPARE ADMIN EMAIL
        // EXACT FIVE FIELDS
        // =====================================

        const emailBody =
            `Name: ${customerName}\n\n` +
            `Inquiry Coupon Code: ${couponCode}\n\n` +
            `Email Address: ${customerEmail}\n\n` +
            `Mobile Number: ${customerPhone}\n\n` +
            `Project Detail: ${projectDetail}`;


        // =====================================
        // SAVE ENQUIRY IN MONGODB FIRST
        // =====================================

        savedEnquiry = new Enquiry({

            couponCode,

            name: customerName,

            phone: customerPhone,

            email: customerEmail,

            projects: normalizedProjects,

            message: customerMessage,

            enquirySource: source
        });

        await savedEnquiry.save();

        console.log(
            "Enquiry saved in MongoDB:",
            savedEnquiry._id
        );


        // =====================================
        // SEND ADMIN EMAIL USING RESEND
        // =====================================

        try {

            const emailResult = await sendAdminEmail({

                adminEmail,

                customerEmail,

                emailBody
            });

            console.log(
                "Admin email sent successfully:",
                emailResult.id
            );

        } catch (emailError) {

            console.error(
                "ADMIN EMAIL FAILED:",
                emailError.message
            );


            // =====================================
            // ROLLBACK DATABASE ENTRY
            // IF EMAIL SENDING FAILS
            // =====================================

            try {

                await Enquiry.deleteOne({
                    _id: savedEnquiry._id
                });

                console.log(
                    "Failed enquiry entry removed from MongoDB."
                );

                savedEnquiry = null;

            } catch (deleteError) {

                console.error(
                    "MONGODB ROLLBACK FAILED:",
                    deleteError.message
                );
            }

            return res.status(502).json({
                success: false,
                message: CUSTOMER_ERROR_MESSAGE
            });
        }


        // =====================================
        // CUSTOMER SUCCESS RESPONSE
        // DO NOT SEND COUPON OR ADMIN DETAILS
        // =====================================

        return res.status(201).json({

            success: true,

            message: CUSTOMER_SUCCESS_MESSAGE

        });


    } catch (error) {

        console.error(
            "ENQUIRY BACKEND ERROR:",
            error.code || "UNKNOWN",
            error.message
        );


        // =====================================
        // CLEANUP IF DATABASE ENTRY WAS CREATED
        // BUT REQUEST FAILED BEFORE COMPLETION
        // =====================================

        if (savedEnquiry && savedEnquiry._id) {

            try {

                await Enquiry.deleteOne({
                    _id: savedEnquiry._id
                });

                console.log(
                    "Incomplete enquiry entry removed."
                );

            } catch (deleteError) {

                console.error(
                    "DATABASE CLEANUP FAILED:",
                    deleteError.message
                );
            }
        }


        return res.status(500).json({

            success: false,

            message: CUSTOMER_ERROR_MESSAGE

        });
    }

});


module.exports = router;
