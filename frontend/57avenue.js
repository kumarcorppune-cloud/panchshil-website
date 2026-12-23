
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // CONFIGURATION
    // =====================================

    const WHATSAPP_NUMBER = "918830996497";
    const API_URL =
        "https://panchshil-website-h1fn.onrender.com/api/enquiries";

    const POPUP_SUBMITTED_KEY = "avenue57EnquirySubmitted";
    const POPUP_INTERVAL = 30000;
    const REQUEST_TIMEOUT = 120000;

    // =====================================
    // MOBILE NAVIGATION
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (menuToggle && mainNav) {

        menuToggle.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("active");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        mainNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                mainNav.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });

        document.addEventListener("click", event => {
            if (
                !mainNav.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                mainNav.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    // =====================================
    // FOOTER YEAR
    // =====================================

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // =====================================
    // SAFE LOCAL STORAGE
    // Only used to remember popup submission.
    // No browser-side mobile/email cooldown.
    // =====================================

    function storageGet(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            return null;
        }
    }

    function storageSet(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (error) {
            return false;
        }
    }

    // =====================================
    // WHATSAPP FUNCTION
    // Used only by Gallery and Floor Plans.
    // Never used for form submission.
    // =====================================

    function openWhatsApp(message) {

        const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");

        if (!/^[1-9]\d{7,14}$/.test(cleanNumber)) {
            alert("WhatsApp number is not valid.");
            return false;
        }

        const url =
            "https://wa.me/" +
            cleanNumber +
            "?text=" +
            encodeURIComponent(message);

        const whatsappWindow = window.open(url, "_blank");

        if (whatsappWindow) {
            whatsappWindow.opener = null;
        } else {
            window.location.href = url;
        }

        return true;
    }

    // =====================================
    // GALLERY WHATSAPP REQUEST
    // =====================================

    document.querySelectorAll(".gallery-item").forEach(item => {

        item.addEventListener("click", event => {
            event.preventDefault();

            openWhatsApp(
                "Hello, I am interested in 57 Avenue. Please share me details."
            );
        });
    });

    // =====================================
    // FLOOR PLANS WHATSAPP REQUEST
    // =====================================

    document.querySelectorAll(".floor-plan-item").forEach(item => {

        item.addEventListener("click", event => {
            event.preventDefault();

            openWhatsApp(
                "Hello, I am interested in 57 Avenue. Please share Floor Plan"
            );
        });
    });

    // =====================================
    // MOBILE NUMBER FORMATTING
    // =====================================

    function attachMobileFormatting(input) {

        if (!input) return;

        input.addEventListener("input", () => {
            input.value = input.value.replace(/\D/g, "").slice(0, 10);
        });
    }

    const mobileInput = document.getElementById("mobile");
    const popupMobile = document.getElementById("popupMobile");

    attachMobileFormatting(mobileInput);
    attachMobileFormatting(popupMobile);

    // =====================================
    // FORM VALIDATION
    // =====================================

    function validateEnquiry(data) {

        if (!/^[\p{L}][\p{L}\s.'-]{1,59}$/u.test(data.name)) {
            return "Please enter a valid name.";
        }

        if (!/^[6-9]\d{9}$/.test(data.mobile)) {
            return "Please enter a valid 10-digit Indian mobile number.";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
            return "Please enter a valid email address.";
        }

        if (!Array.isArray(data.properties) || data.properties.length === 0) {
            return "Please select 57 Avenue, YOO Villas, or both.";
        }

        const allowedProperties = ["57 Avenue", "YOO Villas"];

        if (!data.properties.every(property =>
            allowedProperties.includes(property)
        )) {
            return "Please select a valid property.";
        }

        if (!data.robot) {
            return "Please confirm I am not a robot.";
        }

        return "";
    }

    // =====================================
    // SAVE SUCCESSFUL ENQUIRY
    // =====================================

    function saveEnquiryAttempt() {
        storageSet(POPUP_SUBMITTED_KEY, "true");
    }

    // =====================================
    // SEND ENQUIRY TO BACKEND
    // WITH 120-SECOND TIMEOUT
    // =====================================

    async function submitEnquiry(data, enquirySource) {

        const payload = {
            name: data.name,
            phone: data.mobile,
            email: data.email,
            projects: data.properties,
            message:
                "Customer is interested in " +
                data.properties.join(", ") +
                " at Panchshil.",
            enquirySource: enquirySource
        };

        const controller = new AbortController();

        const timeoutId = setTimeout(() => {
            controller.abort();
        }, REQUEST_TIMEOUT);

        try {

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(payload),
                signal: controller.signal
            });

            const responseText = await response.text();

            let result = {};

            if (responseText) {
                try {
                    result = JSON.parse(responseText);
                } catch (error) {
                    throw new Error(
                        "The server returned an invalid response. Please try again."
                    );
                }
            }

            if (!response.ok || result.success !== true) {
                throw new Error(
                    result.message ||
                    "Unable to submit your enquiry. Please try again."
                );
            }

            return result;

        } catch (error) {

            if (error.name === "AbortError") {
                throw new Error(
                    "The request timed out. Please try again."
                );
            }

            if (error instanceof TypeError) {
                throw new Error(
                    "Unable to connect to the server. Please check your internet connection and try again."
                );
            }

            throw error;

        } finally {
            clearTimeout(timeoutId);
        }
    }

    // =====================================
    // SHARED FORM SUBMISSION HANDLER
    // =====================================

    async function handleFormSubmission({
        data,
        source,
        messageElement,
        submitButton,
        successMessage
    }) {

        if (!messageElement) return false;

        if (submitButton && submitButton.disabled) {
            return false;
        }

        messageElement.textContent = "";
        messageElement.style.color = "#B42318";

        const validationError = validateEnquiry(data);

        if (validationError) {
            messageElement.textContent = validationError;
            return false;
        }

        const originalButtonText = submitButton
            ? submitButton.textContent
            : "";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "SUBMITTING...";
        }

        try {

            await submitEnquiry(data, source);

            saveEnquiryAttempt();

            messageElement.style.color = "#247044";
            messageElement.textContent = successMessage;

            if (submitButton) {
                submitButton.textContent = "SUBMITTED";
            }

            return true;

        } catch (error) {

            console.error("Enquiry submission failed:", error);

            messageElement.style.color = "#B42318";
            messageElement.textContent =
                error.message ||
                "Something went wrong. Please try again.";

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }

            return false;
        }
    }

    // =====================================
    // MAIN REGISTER FORM
    // =====================================

    const interestForm = document.getElementById("interestForm");
    const formMessage = document.getElementById("formMessage");

    if (interestForm && formMessage) {

        interestForm.addEventListener("submit", async event => {

            event.preventDefault();

            const submitButton =
                interestForm.querySelector('button[type="submit"]');

            const nameField = document.getElementById("fullName");
            const emailField = document.getElementById("email");
            const robotField = document.getElementById("robotCheck");

            const data = {
                name: nameField ? nameField.value.trim() : "",
                mobile: mobileInput ? mobileInput.value.trim() : "",
                email: emailField ? emailField.value.trim() : "",
                robot: robotField ? robotField.checked : false,

                properties: Array.from(
                    interestForm.querySelectorAll(
                        'input[name="property"]:checked'
                    )
                ).map(input => input.value)
            };

            await handleFormSubmission({
                data,
                source: "Bottom Enquiry Form",
                messageElement: formMessage,
                submitButton,
                successMessage:
                    "Thank you! Your enquiry has been submitted successfully. Our team will contact you shortly."
            });
        });
    }

    // =====================================
    // ENQUIRY POPUP
    // IMMEDIATE + EVERY 30 SECONDS
    // =====================================

    const enquiryPopup = document.getElementById("enquiryPopup");
    const closePopupButton =
        document.getElementById("closeEnquiryPopup");

    const popupForm =
        document.getElementById("popupEnquiryForm");

    const popupMessage =
        document.getElementById("popupMessage");

    let popupTimer = null;

    function popupAlreadySubmitted() {
        return storageGet(POPUP_SUBMITTED_KEY) === "true";
    }

    function showPopup() {

        if (!enquiryPopup || popupAlreadySubmitted()) return;

        enquiryPopup.classList.add("active");
        enquiryPopup.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";

        const firstInput = document.getElementById("popupName");

        if (firstInput) {
            firstInput.focus();
        }
    }

    function closePopup() {

        if (!enquiryPopup) return;

        enquiryPopup.classList.remove("active");
        enquiryPopup.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";

        if (!popupAlreadySubmitted()) {
            schedulePopup();
        }
    }

    function schedulePopup() {

        clearTimeout(popupTimer);

        if (popupAlreadySubmitted()) return;

        popupTimer = setTimeout(() => {
            showPopup();
        }, POPUP_INTERVAL);
    }

    if (enquiryPopup && popupForm && popupMessage) {

        if (!popupAlreadySubmitted()) {
            showPopup();
        }

        if (closePopupButton) {
            closePopupButton.addEventListener("click", closePopup);
        }

        enquiryPopup.addEventListener("click", event => {
            if (event.target === enquiryPopup) {
                closePopup();
            }
        });

        document.addEventListener("keydown", event => {

            if (
                event.key === "Escape" &&
                enquiryPopup.classList.contains("active")
            ) {
                closePopup();
            }
        });

        popupForm.addEventListener("submit", async event => {

            event.preventDefault();

            const submitButton =
                popupForm.querySelector('button[type="submit"]');

            const popupNameField =
                document.getElementById("popupName");

            const popupEmailField =
                document.getElementById("popupEmail");

            const popupRobotField =
                document.getElementById("popupRobot");

            const data = {
                name: popupNameField
                    ? popupNameField.value.trim()
                    : "",

                mobile: popupMobile
                    ? popupMobile.value.trim()
                    : "",

                email: popupEmailField
                    ? popupEmailField.value.trim()
                    : "",

                robot: popupRobotField
                    ? popupRobotField.checked
                    : false,

                properties: Array.from(
                    popupForm.querySelectorAll(
                        'input[name="popupProperty"]:checked'
                    )
                ).map(input => input.value)
            };

            const success = await handleFormSubmission({
                data,
                source: "Popup Enquiry",
                messageElement: popupMessage,
                submitButton,
                successMessage:
                    "Thank you! Your enquiry has been submitted successfully."
            });

            if (!success) return;

            clearTimeout(popupTimer);

            setTimeout(() => {

                enquiryPopup.classList.remove("active");
                enquiryPopup.setAttribute("aria-hidden", "true");
                document.body.style.overflow = "";

            }, 1200);
        });
    }

    // =====================================
    // SCROLL REVEAL ANIMATIONS
    // =====================================

    const main = document.querySelector("main");

    if (main) {

        const animationGroups = [
            { selector: ".section-heading", direction: "up" },
            { selector: ".overview-image", direction: "left" },
            { selector: ".overview-info", direction: "right" },
            { selector: ".floor-plan-item", direction: "right" },
            { selector: ".gallery-item:nth-child(odd)", direction: "left" },
            { selector: ".gallery-item:nth-child(even)", direction: "right" },
            { selector: ".residency-image", direction: "left" },
            { selector: ".residency-info", direction: "right" },
            { selector: ".location-map", direction: "right" },
            { selector: ".location-info", direction: "left" },
            { selector: ".register-card", direction: "right" }
        ];

        const animatedElements = new Set();

        animationGroups.forEach(group => {

            main.querySelectorAll(group.selector).forEach(element => {

                if (animatedElements.has(element)) return;

                animatedElements.add(element);

                element.classList.remove(
                    "edge-reveal-left",
                    "edge-reveal-right",
                    "reveal-reset",
                    "is-in-view"
                );

                element.classList.add("reveal-" + group.direction);
            });
        });

        if ("IntersectionObserver" in window) {

            const animationObserver = new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                        } else {
                            entry.target.classList.remove("is-visible");
                        }
                    });
                },
                {
                    root: main,
                    threshold: 0.12,
                    rootMargin: "0px 0px -40px 0px"
                }
            );

            animatedElements.forEach(element => {
                animationObserver.observe(element);
            });

        } else {

            animatedElements.forEach(element => {
                element.classList.add("is-visible");
            });
        }
    }

    // =====================================
    // WEBSITE INITIALIZATION
    // =====================================

    document.body.classList.add("website-loaded");

    console.log("PANCHSHIL 57 Avenue Loaded Successfully");

});
