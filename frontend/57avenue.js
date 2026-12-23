
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // CONFIGURATION
    // =====================================

    const WHATSAPP_NUMBER = "918830996497";
    const API_URL = "https://panchshil-website-h1fn.onrender.com/api/enquiries";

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

            const message =
                "Hello, I am interested in 57 Avenue. Please share me details.";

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
                "Hello, I am interested in 57 Avenue. Please share Floor Plan";

            openWhatsApp(message);
        });
    });

    // =====================================
    // FLOOR PLANS CAROUSEL
    // =====================================

    const floorPlansCarousel =
        document.getElementById("floorPlansCarousel");

    const floorPlanPrev =
        document.getElementById("floorPlanPrev");

    const floorPlanNext =
        document.getElementById("floorPlanNext");

    if (floorPlansCarousel) {

        const floorPlanCards = Array.from(
            floorPlansCarousel.querySelectorAll(".floor-plan-item")
        );

        if (floorPlanCards.length > 0) {

            let currentFloorPlan = 0;
            let pauseAutoSlideUntil = 0;
            let scrollUpdateTimer = null;

            function getFloorPlanStep() {

                const cardWidth =
                    floorPlanCards[0].getBoundingClientRect().width;

                const styles = window.getComputedStyle(
                    floorPlansCarousel
                );

                const gap =
                    parseFloat(styles.columnGap) ||
                    parseFloat(styles.gap) ||
                    0;

                return cardWidth + gap;
            }

            function updateFloorPlanIndex() {

                const step = getFloorPlanStep();

                if (step <= 0) return;

                const index = Math.round(
                    floorPlansCarousel.scrollLeft / step
                );

                currentFloorPlan = Math.max(
                    0,
                    Math.min(floorPlanCards.length - 1, index)
                );
            }

            function moveFloorPlan(index, manual = true) {

                currentFloorPlan =
                    (index + floorPlanCards.length) %
                    floorPlanCards.length;

                floorPlansCarousel.scrollTo({
                    left: currentFloorPlan * getFloorPlanStep(),
                    behavior: "smooth"
                });

                if (manual) {
                    pauseAutoSlideUntil = Date.now() + 5000;
                }
            }

            if (floorPlanNext) {
                floorPlanNext.addEventListener("click", () => {
                    moveFloorPlan(currentFloorPlan + 1, true);
                });
            }

            if (floorPlanPrev) {
                floorPlanPrev.addEventListener("click", () => {
                    moveFloorPlan(currentFloorPlan - 1, true);
                });
            }

            floorPlansCarousel.addEventListener(
                "scroll",
                () => {

                    updateFloorPlanIndex();

                    clearTimeout(scrollUpdateTimer);

                    scrollUpdateTimer = setTimeout(() => {
                        updateFloorPlanIndex();
                    }, 120);

                },
                { passive: true }
            );

            // MOUSE DRAG SUPPORT

            let isDragging = false;
            let dragStarted = false;
            let dragStartX = 0;
            let dragScrollLeft = 0;

            floorPlansCarousel.addEventListener(
                "pointerdown",
                event => {

                    if (event.pointerType !== "mouse") return;
                    if (event.button !== 0) return;

                    isDragging = true;
                    dragStarted = false;

                    dragStartX = event.clientX;
                    dragScrollLeft = floorPlansCarousel.scrollLeft;

                    pauseAutoSlideUntil = Date.now() + 5000;

                    floorPlansCarousel.style.cursor = "grabbing";
                }
            );

            floorPlansCarousel.addEventListener(
                "pointermove",
                event => {

                    if (!isDragging) return;

                    const distance = event.clientX - dragStartX;

                    if (Math.abs(distance) > 5) {
                        dragStarted = true;
                    }

                    if (dragStarted) {
                        floorPlansCarousel.scrollLeft =
                            dragScrollLeft - distance;
                    }
                }
            );

            function stopFloorPlanDrag() {

                if (!isDragging) return;

                isDragging = false;

                floorPlansCarousel.style.cursor = "grab";

                updateFloorPlanIndex();

                pauseAutoSlideUntil = Date.now() + 5000;
            }

            floorPlansCarousel.addEventListener(
                "pointerup",
                stopFloorPlanDrag
            );

            floorPlansCarousel.addEventListener(
                "pointercancel",
                stopFloorPlanDrag
            );

            floorPlansCarousel.addEventListener(
                "pointerleave",
                stopFloorPlanDrag
            );

            floorPlansCarousel.addEventListener(
                "click",
                event => {

                    if (dragStarted) {

                        event.preventDefault();
                        event.stopPropagation();

                        dragStarted = false;
                    }

                },
                true
            );

            // PAUSE ON HOVER / FOCUS

            floorPlansCarousel.addEventListener(
                "mouseenter",
                () => {
                    pauseAutoSlideUntil = Date.now() + 5000;
                }
            );

            floorPlansCarousel.addEventListener(
                "focusin",
                () => {
                    pauseAutoSlideUntil = Date.now() + 5000;
                }
            );

            floorPlansCarousel.addEventListener(
                "focusout",
                () => {
                    pauseAutoSlideUntil = Date.now() + 5000;
                }
            );

            // AUTOMATIC SLIDE EVERY 3 SECONDS

            const autoSlideTimer = setInterval(() => {

                if (document.hidden) return;
                if (isDragging) return;
                if (Date.now() < pauseAutoSlideUntil) return;

                moveFloorPlan(currentFloorPlan + 1, false);

            }, 3000);

            // RESPONSIVE RESIZE

            window.addEventListener("resize", () => {

                floorPlansCarousel.scrollTo({
                    left: currentFloorPlan * getFloorPlanStep(),
                    behavior: "auto"
                });

            });

        }
    }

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
    // SAVE SUCCESSFUL ENQUIRY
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

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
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
    // FORM SUBMISSION HELPER
    // =====================================

    async function handleFormSubmission({
        data,
        source,
        messageElement,
        submitButton,
        successMessage
    }) {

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

            saveEnquiryAttempt(data);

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

        popupForm.addEventListener("submit", async event => {

            event.preventDefault();

            const popupMessage =
                document.getElementById("popupMessage");

            const submitButton =
                popupForm.querySelector('button[type="submit"]');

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
