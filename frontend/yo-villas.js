
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // CONFIGURATION
    // =====================================

    const WHATSAPP_NUMBER = "918830996497";

    const API_URL =
        "https://panchshil-website-h1fn.onrender.com/api/enquiries";

    const POPUP_SUBMITTED_KEY = "yooVillasEnquirySubmitted";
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
            return true;
        }

        window.location.href = url;
        return true;
    }

    // =====================================
    // GALLERY WHATSAPP REQUEST
    // =====================================

    document.querySelectorAll(".gallery-item").forEach(item => {

        item.addEventListener("click", event => {

            event.preventDefault();

            openWhatsApp(
                "Hello, I am interested in YOO Villas. Please share more details."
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
                "Hello, I am interested in YOO Villas. Please share Floor Plan."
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
    // POPUP ELEMENTS
    // =====================================

    const enquiryPopup = document.getElementById("enquiryPopup");
    const closePopupButton = document.getElementById("closeEnquiryPopup");
    const popupForm = document.getElementById("popupEnquiryForm");

    let popupTimer = null;

    // =====================================
    // POPUP STORAGE STATUS
    // =====================================

    function popupAlreadySubmitted() {
        return storageGet(POPUP_SUBMITTED_KEY) === "true";
    }

    function saveEnquiryAttempt() {
        storageSet(POPUP_SUBMITTED_KEY, "true");
    }

    // =====================================
    // POPUP FUNCTIONS
    // =====================================

    function showPopup() {

        if (!enquiryPopup || popupAlreadySubmitted()) return;

        enquiryPopup.classList.add("active");
        enquiryPopup.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";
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

    function closePopupAfterSuccess() {

        if (!enquiryPopup) return;

        clearTimeout(popupTimer);

        enquiryPopup.classList.remove("active");
        enquiryPopup.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";
    }

    function schedulePopup() {

        clearTimeout(popupTimer);

        if (!enquiryPopup || popupAlreadySubmitted()) return;

        popupTimer = setTimeout(() => {
            showPopup();
        }, POPUP_INTERVAL);
    }

    // =====================================
    // POPUP INITIALIZATION
    // =====================================

    if (enquiryPopup && popupForm) {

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
    }

    // =====================================
    // SHARED FORM VALIDATION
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
            return "Please select YOO Villas, 57 Avenue, or both.";
        }

        const validProjects = ["YOO Villas", "57 Avenue"];

        if (!data.properties.every(project => validProjects.includes(project))) {
            return "Please select a valid project.";
        }

        if (!data.robot) {
            return "Please confirm I am not a robot.";
        }

        return "";
    }

    // =====================================
    // SEND ENQUIRY TO BACKEND
    // =====================================

    async function submitEnquiry(data, enquirySource) {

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

                body: JSON.stringify({

                    name: data.name,
                    phone: data.mobile,
                    email: data.email,
                    projects: data.properties,

                    message:
                        "Customer enquiry for " +
                        data.properties.join(", "),

                    enquirySource: enquirySource

                }),

                signal: controller.signal

            });

            const responseText = await response.text();

            let result = {};

            if (responseText) {
                try {
                    result = JSON.parse(responseText);
                } catch (error) {
                    throw new Error(
                        "Server returned an invalid response. Please try again later."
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
                    "The request timed out. Please check your enquiry status with our team before submitting again."
                );
            }

            if (error instanceof TypeError) {
                throw new Error(
                    "Network connection failed. Please check your internet connection and try again."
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

    async function handleFormSubmission(options) {

        const {
            event,
            form,
            messageElement,
            nameInput,
            mobileField,
            emailInput,
            robotInput,
            projectSelector,
            enquirySource,
            successCallback
        } = options;

        event.preventDefault();

        if (!form || !messageElement) return;

        const submitButton =
            form.querySelector('button[type="submit"]');

        if (submitButton && submitButton.disabled) return;

        const originalButtonText = submitButton
            ? submitButton.textContent
            : "";

        const data = {

            name: nameInput ? nameInput.value.trim() : "",

            mobile: mobileField ? mobileField.value.trim() : "",

            email: emailInput ? emailInput.value.trim() : "",

            robot: robotInput ? robotInput.checked : false,

            properties: Array.from(
                form.querySelectorAll(projectSelector)
            ).map(input => input.value)

        };

        messageElement.textContent = "";
        messageElement.style.color = "#B42318";

        const validationError = validateEnquiry(data);

        if (validationError) {
            messageElement.textContent = validationError;
            return;
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "SUBMITTING...";
        }

        try {

            await submitEnquiry(data, enquirySource);

            saveEnquiryAttempt();

            messageElement.style.color = "#247044";

            messageElement.textContent =
                "Thank you! Your enquiry has been submitted successfully. Our team will contact you soon.";

            form.reset();

            if (successCallback) {
                successCallback();
            }

        } catch (error) {

            console.error(enquirySource + " error:", error);

            messageElement.style.color = "#B42318";

            messageElement.textContent =
                error.message ||
                "Unable to submit your enquiry. Please try again.";

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }
    }

    // =====================================
    // MAIN REGISTER FORM
    // =====================================

    const interestForm = document.getElementById("interestForm");
    const formMessage = document.getElementById("formMessage");

    if (interestForm && formMessage) {

        interestForm.addEventListener("submit", event => {

            handleFormSubmission({

                event,

                form: interestForm,

                messageElement: formMessage,

                nameInput: document.getElementById("fullName"),

                mobileField: mobileInput,

                emailInput: document.getElementById("email"),

                robotInput: document.getElementById("robotCheck"),

                projectSelector: 'input[name="property"]:checked',

                enquirySource: "YOO Villas - Bottom Enquiry Form",

                successCallback: () => {

                    clearTimeout(popupTimer);

                    closePopupAfterSuccess();
                }

            });
        });
    }

    // =====================================
    // POPUP FORM SUBMISSION
    // =====================================

    if (popupForm) {

        popupForm.addEventListener("submit", event => {

            handleFormSubmission({

                event,

                form: popupForm,

                messageElement:
                    document.getElementById("popupMessage"),

                nameInput:
                    document.getElementById("popupName"),

                mobileField: popupMobile,

                emailInput:
                    document.getElementById("popupEmail"),

                robotInput:
                    document.getElementById("popupRobot"),

                projectSelector:
                    'input[name="popupProperty"]:checked',

                enquirySource: "YOO Villas - Popup Enquiry",

                successCallback: () => {

                    clearTimeout(popupTimer);

                    setTimeout(() => {
                        closePopupAfterSuccess();
                    }, 1500);
                }

            });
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

    console.log("PANCHSHIL YOO Villas Loaded Successfully");

});
