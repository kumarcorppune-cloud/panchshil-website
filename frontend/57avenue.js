
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // CONFIGURATION
    // =====================================

    const WHATSAPP_NUMBER = "918830996497";
    const POPUP_SUBMITTED_KEY = "avenue57EnquirySubmitted";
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

            const imageNumber = item.dataset.gallery;

            const message =
                "Hello, I am interested in 57 Avenue. " +
                "Please share Gallery Image " +
                imageNumber +
                " and more details.";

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
            return "Please select 57 Avenue, Yo Villas, or both.";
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
    // SAVE ENQUIRY
    // =====================================

    function saveEnquiryAttempt(data) {

        const mobileKey = "panchshil_mobile_" + data.mobile;
        const emailKey = "panchshil_email_" + data.email.toLowerCase();

        storageSet(mobileKey, String(Date.now()));
        storageSet(emailKey, "registered");

        // Stop future popup display after WhatsApp opens.
        storageSet(POPUP_SUBMITTED_KEY, "true");
    }

    // =====================================
    // CREATE WHATSAPP MESSAGE
    // =====================================

    function createWhatsAppMessage(data) {

        return (
            "Hello, I would like to register my interest in 57 Avenue.\n\n" +
            "Project: " + data.properties.join(", ") + "\n" +
            "Name: " + data.name + "\n" +
            "Mobile: +91 " + data.mobile + "\n" +
            "Email: " + data.email + "\n\n" +
            "Please contact me with further details."
        );
    }

    // =====================================
    // MAIN REGISTER FORM
    // =====================================

    const interestForm = document.getElementById("interestForm");
    const formMessage = document.getElementById("formMessage");

    if (interestForm && formMessage) {

        interestForm.addEventListener("submit", event => {

            event.preventDefault();

            const data = {
                name: document.getElementById("fullName").value.trim(),
                mobile: mobileInput ? mobileInput.value.trim() : "",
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

            const opened = openWhatsApp(
                createWhatsAppMessage(data)
            );

            if (!opened) {
                formMessage.textContent =
                    "Unable to open WhatsApp. Please try again.";
                return;
            }

            saveEnquiryAttempt(data);

            formMessage.style.color = "#247044";
            formMessage.textContent =
                "WhatsApp has been opened. Please review your message and press Send.";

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

        // Schedule next popup 30 seconds after closing.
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

        // FIRST POPUP: SHOW IMMEDIATELY WHEN WEBSITE OPENS.
        if (!popupAlreadySubmitted()) {
            showPopup();
        }

        // CLOSE BUTTON
        if (closePopupButton) {
            closePopupButton.addEventListener("click", closePopup);
        }

        // CLOSE WHEN CLICKING OUTSIDE POPUP
        enquiryPopup.addEventListener("click", event => {
            if (event.target === enquiryPopup) {
                closePopup();
            }
        });

        // CLOSE WITH ESCAPE KEY
        document.addEventListener("keydown", event => {

            if (
                event.key === "Escape" &&
                enquiryPopup.classList.contains("active")
            ) {
                closePopup();
            }
        });

        // POPUP FORM SUBMISSION
        popupForm.addEventListener("submit", event => {

            event.preventDefault();

            const popupMessage = document.getElementById("popupMessage");

            const data = {
                name: document.getElementById("popupName").value.trim(),
                mobile: popupMobile ? popupMobile.value.trim() : "",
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

            const opened = openWhatsApp(
                createWhatsAppMessage(data)
            );

            if (!opened) {
                popupMessage.textContent =
                    "Unable to open WhatsApp. Please try again.";
                return;
            }

            saveEnquiryAttempt(data);

            // STOP FUTURE POPUPS
            clearTimeout(popupTimer);

            popupMessage.style.color = "#247044";
            popupMessage.textContent =
                "WhatsApp opened. Please review your message and press Send.";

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
