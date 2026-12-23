
/* =====================================
   PANCHSHIL WEBSITE - JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // CONFIGURATION
    // =====================================

    const ENQUIRY_MESSAGE =
        "Hello Panchshil Team,\n\n" +
        "I am interested in both your residential projects, YOO Villas and 57 Avenue. " +
        "Please share the project details.\n\n" +
        "Thank you.";

    const API_URL =
        "https://panchshil-website-h1fn.onrender.com/api/enquiries";

    const REQUEST_TIMEOUT = 120000;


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
    // PROJECT SCROLL ANIMATIONS
    // =====================================

    const yoImage = document.querySelector(".yo-preview .project-media");
    const yoInfo = document.querySelector(".yo-preview .project-info");

    const avenueImage = document.querySelector(".avenue-preview .project-media");
    const avenueInfo = document.querySelector(".avenue-preview .project-info");

    const sectionHeading = document.querySelector(".section-heading");
    const enquiryContainer = document.querySelector(".enquiry-container");

    if (yoImage) yoImage.classList.add("reveal-left");
    if (yoInfo) yoInfo.classList.add("reveal-right");

    if (avenueImage) avenueImage.classList.add("reveal-right");
    if (avenueInfo) avenueInfo.classList.add("reveal-left");

    if (sectionHeading) sectionHeading.classList.add("reveal-up");
    if (enquiryContainer) enquiryContainer.classList.add("reveal-up");

    const animatedElements = document.querySelectorAll(
        ".reveal-left, .reveal-right, .reveal-up"
    );

    if ("IntersectionObserver" in window) {

        const animationObserver = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                } else {
                    entry.target.classList.remove("is-visible");
                }

            });

        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        });

        animatedElements.forEach(element => {
            animationObserver.observe(element);
        });

    } else {

        animatedElements.forEach(element => {
            element.classList.add("is-visible");
        });

    }


    // =====================================
    // PROJECT VIDEOS
    // =====================================

    document.querySelectorAll(".project-video").forEach(video => {

        video.muted = true;

        video.play().catch(() => {
            // Browser may block autoplay.
        });

    });


    // =====================================
    // HEADER SCROLL EFFECT
    // =====================================

    const header = document.querySelector(".main-header");
    const mainContent = document.querySelector("main");

    if (header && mainContent) {

        mainContent.addEventListener("scroll", () => {

            if (mainContent.scrollTop > 50) {
                header.classList.add("scrolled");
            } else {
                header.classList.remove("scrolled");
            }

        }, { passive: true });

    }


    // =====================================
    // CURRENT YEAR
    // =====================================

    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // =====================================
    // SMOOTH INTERNAL NAVIGATION
    // =====================================

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {

        anchor.addEventListener("click", function(event) {

            const targetId = this.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    });


    // =====================================
    // PANCHSHIL ENQUIRY POPUP
    // =====================================

    const popup = document.getElementById("enquiryPopup");
    const popupClose = document.getElementById("popupClose");

    let popupTimer = null;


    // SHOW POPUP

    function showPopup() {

        if (!popup) return;
        if (popup.classList.contains("active")) return;

        popup.classList.add("active");
        popup.setAttribute("aria-hidden", "false");

        document.body.classList.add("popup-open");

    }


    // HIDE POPUP

    function hidePopup() {

        if (!popup) return;

        popup.classList.remove("active");
        popup.setAttribute("aria-hidden", "true");

        document.body.classList.remove("popup-open");

    }


    // CLOSE BUTTON

    if (popupClose) {
        popupClose.addEventListener("click", hidePopup);
    }


    // CLOSE BY CLICKING OUTSIDE

    if (popup) {

        popup.addEventListener("click", event => {

            if (event.target === popup) {
                hidePopup();
            }

        });

    }


    // CLOSE USING ESCAPE

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && popup?.classList.contains("active")) {
            hidePopup();
        }

    });


    // =====================================
    // POPUP TIMER
    // FIRST POPUP AFTER 30 SECONDS
    // REPEAT EVERY 30 SECONDS
    // =====================================

    function scheduleNextPopup() {

        if (!popup) return;

        popupTimer = setTimeout(() => {

            showPopup();
            scheduleNextPopup();

        }, 30000);

    }


    if (popup) {
        scheduleNextPopup();
    }


    // =====================================
    // MOBILE NUMBER VALIDATION
    // =====================================

    document.querySelectorAll('input[name="mobile"]').forEach(input => {

        input.addEventListener("input", () => {

            input.value = input.value.replace(/\D/g, "").slice(0, 10);

        });

    });


    // =====================================
    // ENQUIRY FORM SUBMISSION
    // PANCHSHIL BACKEND + MONGODB + ADMIN GMAIL
    // NO WHATSAPP REDIRECT
    // =====================================

    const enquiryForms = document.querySelectorAll("[data-enquiry-form]");

    enquiryForms.forEach(form => {

        const status = form.querySelector(".form-status");
        const submitButton = form.querySelector(".enquiry-submit");

        const originalButtonHTML = submitButton
            ? submitButton.innerHTML
            : "";

        form.addEventListener("submit", async event => {

            event.preventDefault();

            // Prevent duplicate submissions

            if (
                form.dataset.submitting === "true" ||
                form.dataset.submitted === "true"
            ) {
                return;
            }


            // HTML FORM VALIDATION

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }


            // PHONE VALIDATION

            const phone = form.querySelector('input[name="mobile"]');

            if (!phone || !/^[6-9][0-9]{9}$/.test(phone.value.trim())) {

                if (status) {
                    status.textContent =
                        "Please enter a valid 10-digit mobile number.";

                    status.className = "form-status error";
                }

                phone?.focus();
                return;
            }


            // PROJECT VALIDATION

            const selectedProjects = Array.from(
                form.querySelectorAll('input[name="project"]:checked')
            ).map(input => input.value.trim());

            if (selectedProjects.length === 0) {

                if (status) {
                    status.textContent =
                        "Please select at least one project.";

                    status.className = "form-status error";
                }

                return;
            }


            // ROBOT CHECKBOX VALIDATION

            const robotCheck = form.querySelector(
                'input[name="robot_confirmation"]'
            );

            if (!robotCheck || !robotCheck.checked) {

                if (status) {
                    status.textContent =
                        "Please tick the I'm not a robot box.";

                    status.className = "form-status error";
                }

                return;
            }


            // CUSTOMER DETAILS

            const name = form.querySelector(
                'input[name="name"]'
            )?.value.trim();

            const email = form.querySelector(
                'input[name="email"]'
            )?.value.trim();

            if (!name || !email) {

                if (status) {
                    status.textContent =
                        "Please enter your name and email address.";

                    status.className = "form-status error";
                }

                return;
            }


            // ENQUIRY SOURCE

            const sourceInput = form.querySelector(
                'input[name="enquiry_source"]'
            );

            const source = sourceInput?.value.trim()
                || "Main Panchshil Website";


            // PREPARE BACKEND DATA

            const enquiryData = {
                name: name,
                phone: phone.value.trim(),
                email: email,
                projects: selectedProjects,
                message: ENQUIRY_MESSAGE,
                enquirySource: source
            };


            // LOADING STATE

            form.dataset.submitting = "true";

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }

            if (status) {
                status.textContent =
                    "Please wait. Your enquiry is being submitted...";

                status.className = "form-status";
            }


            // REQUEST TIMEOUT

            const controller = new AbortController();

            const timeoutId = setTimeout(() => {
                controller.abort();
            }, REQUEST_TIMEOUT);


            try {

                // SEND REQUEST TO PANCHSHIL BACKEND

                const response = await fetch(API_URL, {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },

                    body: JSON.stringify(enquiryData),

                    signal: controller.signal

                });


                // READ RESPONSE SAFELY

                const responseText = await response.text();

                let result;

                try {

                    result = responseText
                        ? JSON.parse(responseText)
                        : {};

                } catch (parseError) {

                    throw new Error(
                        "The server returned an invalid response. Please try again."
                    );
                }


                // CHECK BACKEND RESPONSE

                if (!response.ok || result.success !== true) {

                    throw new Error(
                        result.message ||
                        `Server error (${response.status}). Please try again.`
                    );
                }


                // MARK FORM AS SUBMITTED

                form.dataset.submitting = "false";
                form.dataset.submitted = "true";


                // STOP FUTURE POPUP TIMER

                if (popupTimer) {
                    clearTimeout(popupTimer);
                    popupTimer = null;
                }


                // SUCCESS MESSAGE

                if (status) {

                    status.textContent =
                        "Your enquiry has been submitted successfully. Thank you!";

                    status.className = "form-status success";
                }


                // DISABLE SUCCESSFUL FORM

                if (submitButton) {

                    submitButton.disabled = true;

                    submitButton.textContent = "Enquiry Submitted";
                }


                // CLOSE POPUP AFTER SUCCESS

                setTimeout(() => {
                    hidePopup();
                }, 1800);


                console.log(
                    "Panchshil enquiry submitted successfully."
                );


            } catch (error) {

                console.error(
                    "Panchshil enquiry submission error:",
                    error
                );

                let errorMessage;

                if (error.name === "AbortError") {

                    errorMessage =
                        "The request timed out. Please check your connection. If you already received confirmation, do not submit again.";

                } else if (error instanceof TypeError) {

                    errorMessage =
                        "Unable to connect to the server. Please check your internet connection and try again.";

                } else {

                    errorMessage =
                        error.message ||
                        "Submission failed. Please try again.";
                }


                // DISPLAY ERROR

                if (status) {

                    status.textContent = errorMessage;

                    status.className = "form-status error";
                }


                // ALLOW RETRY AFTER FAILURE

                form.dataset.submitting = "false";

                if (submitButton) {

                    submitButton.disabled = false;

                    submitButton.innerHTML = originalButtonHTML;
                }


            } finally {

                clearTimeout(timeoutId);
            }

        });

    });


    // =========================================
    // YO VILLAS - FULL WEBSITE SCROLL ANIMATION
    // =========================================

    const page = document.querySelector(".yo-villas-page");

    if (page) {

        const main = page.querySelector(".project-main");

        if (main && "IntersectionObserver" in window) {

            const animationTargets = [
                {
                    selector: ".project-section-heading",
                    direction: "up"
                },
                {
                    selector: "#overview .overview-video-frame > img",
                    direction: "left"
                },
                {
                    selector: "#overview .video-placeholder-text",
                    direction: "right"
                },
                {
                    selector: ".gallery-item",
                    direction: "alternating"
                },
                {
                    selector: "#residency .residency-video-frame",
                    direction: "left"
                },
                {
                    selector: "#location .location-video-frame",
                    direction: "right"
                },
                {
                    selector: ".project-enquiry .enquiry-content",
                    direction: "left"
                },
                {
                    selector: ".project-enquiry .project-enquiry-form",
                    direction: "right"
                }
            ];

            const animatedElements = new Set();

            animationTargets.forEach(group => {

                const elements = page.querySelectorAll(group.selector);

                elements.forEach((element, index) => {

                    if (animatedElements.has(element)) return;

                    animatedElements.add(element);

                    let direction = group.direction;

                    if (direction === "alternating") {
                        direction = index % 2 === 0 ? "left" : "right";
                    }

                    element.classList.add("yv-motion");
                    element.classList.add("yv-motion-" + direction);

                });

            });

            const observer = new IntersectionObserver(entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.remove("is-in-view");

                        requestAnimationFrame(() => {
                            requestAnimationFrame(() => {
                                entry.target.classList.add("is-in-view");
                            });
                        });

                    } else {

                        entry.target.classList.remove("is-in-view");

                    }

                });

            }, {
                root: main,
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            });

            animatedElements.forEach(element => {
                observer.observe(element);
            });

        } else if (main) {

            page.querySelectorAll(
                ".project-section-heading, .gallery-item, " +
                "#overview .overview-video-frame > img, " +
                "#overview .video-placeholder-text, " +
                "#residency .residency-video-frame, " +
                "#location .location-video-frame, " +
                ".project-enquiry .enquiry-content, " +
                ".project-enquiry .project-enquiry-form"
            ).forEach(element => {
                element.style.opacity = "1";
                element.style.transform = "none";
            });

        }

    }


    // =====================================
    // WEBSITE INITIALIZATION
    // =====================================

    document.body.classList.add("website-loaded");

    console.log("PANCHSHIL Website Loaded Successfully");

});
