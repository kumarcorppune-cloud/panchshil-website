
const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const Enquiry = require("../models/Enquiry");

// =====================================
// GMAIL TRANSPORTER
// =====================================

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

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

        const existing = await Enquiry.findOne({ couponCode });

        if (!existing) {
            return couponCode;
        }
    }

    throw new Error("Unable to generate unique coupon code.");
}

// =====================================
// SUBMIT ENQUIRY
// MONGODB + ADMIN GMAIL
// NO WHATSAPP REDIRECT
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
        } = req.body;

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

        // =====================================
        // PHONE VALIDATION
        // =====================================

        if (!/^[6-9][0-9]{9}$/.test(phone)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number."
            });
        }

        // =====================================
        // EMAIL VALIDATION
        // =====================================

        const customerEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

        // Accept old and new YOO Villas spelling
        const normalizedProjects = selectedProjects.map(project => {

            if (project === "Yo Villas") {
                return "YOO Villas";
            }

            return project;
        });

        const allowedProjects = [
            "YOO Villas",
            "57 Avenue"
        ];

        if (
            normalizedProjects.length === 0 ||
            normalizedProjects.some(
                project =>
                    typeof project !== "string" ||
                    !allowedProjects.includes(project)
            )
        ) {

            return res.status(400).json({
                success: false,
                message: "Please select a valid project."
            });
        }

        // =====================================
        // GENERATE COUPON CODE
        // =====================================

        const couponCode = await generateCouponCode();

        // =====================================
        // PREPARE CUSTOMER MESSAGE
        // =====================================

        const customerMessage =
            typeof message === "string" && message.trim()
                ? message.trim()
                : "The customer is interested in the selected project(s).";

        const customerName = name.trim();

        const customerPhone = phone;

        const source =
            typeof enquirySource === "string" && enquirySource.trim()
                ? enquirySource.trim()
                : "Main Panchshil Website";

        // =====================================
        // SAVE ENQUIRY IN MONGODB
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

        // =====================================
        // PREPARE PRIVATE ADMIN EMAIL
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
        // SEND EMAIL ONLY TO ADMIN
        // =====================================

        await transporter.sendMail({

            from: `"Panchshil Website" <${process.env.EMAIL_USER}>`,

            to: process.env.ADMIN_EMAIL || "kumarcorppune@gmail.com",

            subject: "NEW CUSTOMER ENQUIRY",

            text: emailBody,

            replyTo: customerEmail

        });

        // =====================================
        // SUCCESS RESPONSE
        // DO NOT EXPOSE COUPON OR ADMIN EMAIL
        // =====================================

        return res.status(201).json({

            success: true,

            message: "Your enquiry has been submitted successfully."

        });

    } catch (error) {

        console.error("Enquiry Error:", error);

        return res.status(500).json({

            success: false,

            message: "Something went wrong. Please try again."

        });

    }

});

module.exports = router;
