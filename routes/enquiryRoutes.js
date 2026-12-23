
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const Enquiry = require("../models/Enquiry");

// Gmail transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

// Generate unique enquiry coupon code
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

        // Required field validation
        if (
            !name?.trim() ||
            !phone ||
            !email?.trim() ||
            !projects
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        // Phone validation
        if (!/^[6-9][0-9]{9}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number."
            });
        }

        // Project validation
        const selectedProjects = Array.isArray(projects)
            ? [...new Set(projects)]
            : [projects];

        const allowedProjects = ["57 Avenue", "Yo Villas"];

        if (
            selectedProjects.length === 0 ||
            selectedProjects.some(
                project => !allowedProjects.includes(project)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid project."
            });
        }

        // Generate coupon code
        const couponCode = await generateCouponCode();

        // Save enquiry in MongoDB
        const newEnquiry = new Enquiry({
            couponCode,
            name: name.trim(),
            phone,
            email: email.trim().toLowerCase(),
            projects: selectedProjects,
            message: message || "",
            enquirySource: enquirySource || "Main Panchshil Website"
        });

        await newEnquiry.save();

        // Prepare private admin email
        const emailBody =
            `Enquiry Coupon Code: ${couponCode}\n\n` +
            `Name: ${name.trim()}\n\n` +
            `Mobile Number: ${phone}\n\n` +
            `Email Address: ${email.trim().toLowerCase()}\n\n` +
            `Project Name: ${selectedProjects.join(", ")}\n\n` +
            `Customer Message:\n\n` +
            `Hello Panchshil Team,\n\n` +
            `I am interested in both your residential projects, YOO Villas and 57 Avenue. Please share the project details.\n\n` +
            `Thank you.\n\n` +
            `Please contact the customer`;

        // Send notification ONLY to admin
        await transporter.sendMail({
            from: `"Panchshil Website" <${process.env.EMAIL_USER}>`,
            to: process.env.ADMIN_EMAIL,
            subject: "NEW CUSTOMER ENQUIRY",
            text: emailBody,
            replyTo: email.trim().toLowerCase()
        });

        // Do not expose coupon code or admin email to customer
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
