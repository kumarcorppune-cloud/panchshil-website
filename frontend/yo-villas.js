
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // CONFIGURATION
    // =====================================

    const WHATSAPP_NUMBER = "918830996497";

    const API_URL =
        "https://panchshil-website-h1fn.onrender.com/api/enquiries";

    const POPUP_SUBMITTED_KEY = "yooVillasEnquirySubmitted";
    const POPUP_INTERVAL = 30000;

    // =====================================
    // MOBILE NAVIGATION
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (menuToggle && mainNav) {

        menuToggle.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("active");
            menuToggle.setAttribute("aria-expanded", isOpen);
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

            const message =
                "Hello, I am interested in YOO Villas. Please share more details.";

            openWhatsApp(message);
        });
    });

    // =====================================
    // FLOOR PLANS WHATSAPP REQUEST
    // =====================================

    document.querySelectorAll(".floor-plan-item").forEach(item => {

        item.addEventListener("click", event => {

            event.preventDefault();

            const message =
                "Hello, I am interested in YOO Villas. Please share Floor Plan";

            openWhatsApp(message);
        });
    });

    // =====================================
    // MOBILE NUMBER - DIGITS ONLY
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

        if (data.properties.length === 0) {
            return "Please select YOO Villas, 57 Avenue, or both.";
        }

        if (!data.robot) {
            return "Please confirm I am not a robot.";
        }

        const mobileKey = "panchshil_mobile_" + data.mobile;
        const emailKey = "panchshil_email_" + data.email.toLowerCase();

        const mobileUsedAt = storageGet(mobileKey);
        const emailUsed = storageGet(emailKey);

        const now = Date.now();
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;

        if (
            mobileUsedAt &&
            now - Number(mobileUsedAt) < thirtyDays
        ) {
            return "This mobile number has already been used. Please try after 30 days.";
        }

        if (emailUsed) {
            return "This email address has already been registered.";
        }

        return "";
    }

    // =====================================
    // SAVE SUCCESSFUL ENQUIRY ATTEMPT
    // =====================================

    function saveEnquiryAttempt(data) {

        const mobileKey = "panchshil_mobile_" + data.mobile;
        const emailKey = "panchshil_email_" + data.email.toLowerCase();

        storageSet(mobileKey, String(Date.now()));
        storageSet(emailKey, "registered");

        storageSet(POPUP_SUBMITTED_KEY, "true");
    }

    // =====================================
    // SEND ENQUIRY TO BACKEND
    // =====================================

    async function submitEnquiry(data, enquirySource) {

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
                message: "Customer enquiry for " +
                    data.properties.join(", "),
                enquirySource: enquirySource

            })

        });

        let result = {};

        try {
            result = await response.json();
        } catch (error) {
            result = {};
        }

        if (!response.ok || result.success !== true) {
            throw new Error(
                result.message ||
                "Unable to submit your enquiry. Please try again."
            );
        }

        return result;
    }

    // =====================================
    // CLOSE POPUP AFTER SUCCESS
    // =====================================

    function closePopupAfterSuccess() {

        if (!enquiryPopup) return;

        clearTimeout(popupTimer);

        enquiryPopup.classList.remove("active");
        enquiryPopup.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";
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

            const data = {

                name: document.getElementById("fullName").value.trim(),

                mobile: mobileInput
                    ? mobileInput.value.trim()
                    : "",

                email: document.getElementById("email").value.trim(),

                robot: document.getElementById("robotCheck").checked,

                properties: Array.from(
                    interestForm.querySelectorAll(
                        'input[name="property"]:checked'
                    )
                ).map(input => input.value)

            };

            formMessage.textContent = "";
            formMessage.style.color = "#B42318";

            const error = validateEnquiry(data);

            if (error) {
                formMessage.textContent = error;
                return;
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "SUBMITTING...";
            }

            try {

                await submitEnquiry(data, "YOO Villas - Bottom Enquiry Form");

                saveEnquiryAttempt(data);

                clearTimeout(popupTimer);

                closePopupAfterSuccess();

                formMessage.style.color = "#247044";

                formMessage.textContent =
                    "Thank you! Your enquiry has been submitted successfully. Our team will contact you soon.";

                interestForm.reset();

            } catch (error) {

                console.error("Main enquiry error:", error);

                formMessage.style.color = "#B42318";

                formMessage.textContent =
                    error.message ||
                    "Unable to submit your enquiry. Please try again.";

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "SUBMIT";
                }

            }

        });
    }

    // =====================================
    // ENQUIRY POPUP - IMMEDIATE + EVERY 30 SEC
    // =====================================

    const enquiryPopup = document.getElementById("enquiryPopup");
    const closePopupButton = document.getElementById("closeEnquiryPopup");
    const popupForm = document.getElementById("popupEnquiryForm");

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

        // =====================================
        // POPUP FORM SUBMISSION
        // =====================================

        popupForm.addEventListener("submit", async event => {

            event.preventDefault();

            const popupMessage =
                document.getElementById("popupMessage");

            const submitButton =
                popupForm.querySelector('button[type="submit"]');

            const data = {

                name: document.getElementById("popupName").value.trim(),

                mobile: popupMobile
                    ? popupMobile.value.trim()
                    : "",

                email: document.getElementById("popupEmail").value.trim(),

                robot: document.getElementById("popupRobot").checked,

                properties: Array.from(
                    popupForm.querySelectorAll(
                        'input[name="popupProperty"]:checked'
                    )
                ).map(input => input.value)

            };

            popupMessage.textContent = "";
            popupMessage.style.color = "#B42318";

            const error = validateEnquiry(data);

            if (error) {
                popupMessage.textContent = error;
                return;
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "SUBMITTING...";
            }

            try {

                await submitEnquiry(data, "YOO Villas - Popup Enquiry");

                saveEnquiryAttempt(data);

                clearTimeout(popupTimer);

                popupMessage.style.color = "#247044";

                popupMessage.textContent =
                    "Thank you! Your enquiry has been submitted successfully. Our team will contact you soon.";

                popupForm.reset();

                setTimeout(() => {
                    closePopupAfterSuccess();
                }, 1500);

            } catch (error) {

                console.error("Popup enquiry error:", error);

                popupMessage.style.color = "#B42318";

                popupMessage.textContent =
                    error.message ||
                    "Unable to submit your enquiry. Please try again.";

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "SUBMIT ENQUIRY";
                }

            }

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
