
const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
    {
        couponCode: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        projects: {
            type: [{
                type: String,
                enum: ["57 Avenue", "YOO Villas"]
            }],
            required: true,
            validate: {
                validator: function (value) {
                    return value.length > 0;
                },
                message: "Select at least one project."
            }
        },

        message: {
            type: String,
            default: ""
        },

        enquirySource: {
            type: String,
            default: "Website"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Enquiry", enquirySchema);
