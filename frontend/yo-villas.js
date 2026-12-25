document.addEventListener("DOMContentLoaded", () => {

    const WHATSAPP_NUMBER = "918830996497";
    const API_URL = "https://panchshil-website-h1fn.onrender.com/api/enquiries";
    const POPUP_SUBMITTED_KEY = "yooVillasEnquirySubmitted";
    const POPUP_INTERVAL = 30000;
    const REQUEST_TIMEOUT = 120000;

    const SUCCESS_MESSAGE = "Thank you! Your enquiry has been submitted successfully.";
    const ERROR_MESSAGE = "We couldn't submit your enquiry right now. Please try again later.";

    // MOBILE NAVIGATION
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
            if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
                mainNav.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    // FOOTER YEAR
    const currentYear = document.getElementById("currentYear");
    if (currentYear) currentYear.textContent = new Date().getFullYear();

    // LOCAL STORAGE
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

    // WHATSAPP
    function openWhatsApp(message) {
        const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");

        if (!/^[1-9]\d{7,14}$/.test(cleanNumber)) {
            alert("WhatsApp number is not valid.");
            return false;
        }

        const url = "https://wa.me/" + cleanNumber + "?text=" + encodeURIComponent(message);
        const whatsappWindow = window.open(url, "_blank");

        if (whatsappWindow) {
            whatsappWindow.opener = null;
            return true;
        }

        window.location.href = url;
        return true;
    }

    document.querySelectorAll(".gallery-item").forEach(item => {
        item.addEventListener("click", event => {
            event.preventDefault();
            openWhatsApp("Hello, I am interested in YOO Villas. Please share more details.");
        });
    });

    document.querySelectorAll(".floor-plan-item").forEach(item => {
        item.addEventListener("click", event => {
            event.preventDefault();
            openWhatsApp("Hello, I am interested in YOO Villas. Please share Floor Plan.");
        });
    });

    // MOBILE FORMATTING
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

    // POPUP
    const enquiryPopup = document.getElementById("enquiryPopup");
    const closePopupButton = document.getElementById("closeEnquiryPopup");
    const popupForm = document.getElementById("popupEnquiryForm");

    let popupTimer = null;

    function popupAlreadySubmitted() {
        return storageGet(POPUP_SUBMITTED_KEY) === "true";
    }

    function saveEnquiryAttempt() {
        storageSet(POPUP_SUBMITTED_KEY, "true");
    }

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

        if (!popupAlreadySubmitted()) schedulePopup();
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

        popupTimer = setTimeout(showPopup, POPUP_INTERVAL);
    }

    if (enquiryPopup && popupForm) {
        if (!popupAlreadySubmitted()) showPopup();

        if (closePopupButton) {
            closePopupButton.addEventListener("click", closePopup);
        }

        enquiryPopup.addEventListener("click", event => {
            if (event.target === enquiryPopup) closePopup();
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && enquiryPopup.classList.contains("active")) {
                closePopup();
            }
        });
    }

    // FORM VALIDATION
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

        if (!data.robot) return "Please confirm I am not a robot.";

        return "";
    }

    // BACKEND SUBMISSION
    async function submitEnquiry(data, enquirySource) {
        const controller = new AbortController();

        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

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
                    message: "Customer enquiry for " + data.properties.join(", "),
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
                    throw new Error(ERROR_MESSAGE);
                }
            }

            if (!response.ok || result.success !== true) {
                throw new Error(ERROR_MESSAGE);
            }

            return result;

        } catch (error) {
            throw new Error(ERROR_MESSAGE);
        } finally {
            clearTimeout(timeoutId);
        }
    }

    // SHARED FORM HANDLER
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

        const submitButton = form.querySelector('button[type="submit"]');

        if (submitButton && submitButton.disabled) return;

        const originalButtonText = submitButton ? submitButton.textContent : "";

        const data = {
            name: nameInput ? nameInput.value.trim() : "",
            mobile: mobileField ? mobileField.value.trim() : "",
            email: emailInput ? emailInput.value.trim() : "",
            robot: robotInput ? robotInput.checked : false,
            properties: Array.from(form.querySelectorAll(projectSelector))
                .map(input => input.value)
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
            messageElement.textContent = SUCCESS_MESSAGE;

            form.reset();

            if (successCallback) successCallback();

        } catch (error) {
            console.error(enquirySource + " error:", error);
            messageElement.style.color = "#B42318";
            messageElement.textContent = ERROR_MESSAGE;

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }
    }

    // MAIN FORM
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

    // POPUP FORM
    if (popupForm) {
        popupForm.addEventListener("submit", event => {
            handleFormSubmission({
                event,
                form: popupForm,
                messageElement: document.getElementById("popupMessage"),
                nameInput: document.getElementById("popupName"),
                mobileField: popupMobile,
                emailInput: document.getElementById("popupEmail"),
                robotInput: document.getElementById("popupRobot"),
                projectSelector: 'input[name="popupProperty"]:checked',
                enquirySource: "YOO Villas - Popup Enquiry",
                successCallback: () => {
                    clearTimeout(popupTimer);
                    setTimeout(closePopupAfterSuccess, 1500);
                }
            });
        });
    }

    // =====================================
    // VILLA V2 / V3 COMPLETE DETAIL MODAL
    // =====================================

    const villaDetailPanel = document.getElementById("villaDetailPanel");
    const villaDetailTitle = document.getElementById("villaDetailTitle");
    const villaDetailText = document.getElementById("villaDetailText");
    const villaDetailVisual = document.getElementById("villaDetailVisual");
    const closeVillaDetails = document.getElementById("closeVillaDetails");

    let lastVillaTrigger = null;

    const villaInformation = {
        v2: {
            title: "VILLA V2",
            configuration: "5.5 BHK",
            plot: "14,500 sq. ft.",
            carpet: "9,500 sq. ft.",
            feature: "Private Pool",
            specifications: [
                ["RCC STRUCTURE", "G+1 conventional RCC structure with columns, beams and slabs designed as per relevant Indian Standard Codes."],
                ["PAINTING", "Asian Paints textured exterior paint with a 5-coat system."],
                ["TERRACE WATERPROOFING", "MAPEI (Italy) waterproofing system with traditional Brick Bat and China Mosaic / tiling, helping provide waterproofing and reduce heat."],
                ["WOODEN CLADDING", "Accoya Pine Wood by Ritika Wood, treated through an acetylation process for durability and dimensional stability."],
                ["FAÇADE", "Imported ALUMIL aluminium sliding doors and windows with 24 mm DGU glass (6 mm Low-E heat-strengthened + 12 mm air gap + 6 mm clear toughened heat-soaked inner glass). EFP curtain wall glazing with 32 mm DGU glass (8 mm Low-E heat-strengthened + 16 mm air gap + 8 mm clear toughened heat-soaked inner glass), 180 mm Z-type wooden-finish fixed / openable louvers, 103 mm standard Z-type fixed garage louvers for ventilation, and mosquito-net sliding doors."],
                ["FABRICATION", "External fabrication work only."],
                ["ELECTRICAL", "External electrical work only, including light fittings and panel."],
                ["LANDSCAPING / HARDSCAPE", "Lawn shrubs, granite hardscape and strip-tile flooring."],
                ["MAIN ENTRANCE GATE", "Fabricated gate cladded with Ritika Wood, with CAME (Italy) motorised remote gate system."],
                ["BRICKWORK", "Calcium silicate bricks for compound wall and external villa walls, helping reduce solar heat effect and providing fire resistance, water repellency and noise resistance."],
                ["SERVICE PATIO", "Shera Board ceiling, strip-tile flooring and solid Ritika Wood fins."],
                ["LOTUS POND", "Fully developed Lotus Pond at the entrance."],
                ["GLASS RAILING", "Frameless / free-standing railing with silver-anodised aluminium bottom runner, 16.89 mm Sentry laminated safety glass, and SS 304 satin-finish round handrail and accessories."],
                ["PLASTER", "External plaster with grooves."],
                ["SHERA BOARD WITH LIGHTING", "Cassia Shera wooden planks, size 8 × 150 × 3000 mm, in the balcony."],
                ["GARAGE", "Motorised CAME garage shutter, GO Italia model or similar, with concrete flooring."],
                ["DG BACKUP LINE", "DG backup line provided in the panel in the parking garage."],
                ["WATER & ELECTRIC METER", "Water and electricity meters provided in the villa."],
                ["TERRACE RAINWATER PIPING", "Supreme / Finolex / similar UPVC piping."],
                ["PAVERS", "Paver flooring in the villa open space."],
                ["WATER SUPPLY", "Supreme HDPE piping up to the shaft."],
                ["DRAINAGE", "Supreme drainage system."],
                ["SWIMMING POOL", "Fully developed swimming pool with Astral MAC filtration unit."],
                ["GREEN WALL", "Fabricated structure with decorative plants and granite side cladding."]
            ]
        },

        v3: {
            title: "VILLA V3",
            configuration: "4.5 BHK",
            plot: "6,700 sq. ft.",
            carpet: "5,300 sq. ft.",
            feature: "Landscaped Garden",
            specifications: [
                ["RCC STRUCTURE", "G+1 conventional RCC structure with columns, beams and slabs designed as per relevant Indian Standard Codes."],
                ["PAINTING", "Asian Paints textured exterior paint with a 5-coat system."],
                ["TERRACE WATERPROOFING", "MAPEI (Italy) waterproofing system with Brick Bat and China Mosaic treatment for waterproofing and cooling."],
                ["WOODEN CLADDING", "Accoya Pine Wood by Ritika Wood, treated through an acetylation process."],
                ["FAÇADE", "Good-quality aluminium system with 24 mm DGU glass (6 mm Low-E heat-strengthened + 12 mm air gap + 6 mm clear toughened / heat-soaked glass) and 32 mm curtain-wall DGU glass (8 mm + 16 mm air gap + 8 mm). Includes Z-type wooden-finish louvers and mosquito-net sliding doors."],
                ["ELECTRICAL", "External electrical work with light fittings and panel, plus electrical take-off point at the garage."],
                ["LANDSCAPING / HARDSCAPE", "Lawn shrubs, granite hardscape and strip-tile flooring."],
                ["MAIN ENTRANCE & SERVICE GATE", "Fabricated gates cladded with Ritika Wood."],
                ["BRICKWORK", "Calcium silicate bricks helping reduce solar heat effect and providing fire resistance, water repellency and noise resistance."],
                ["PERIPHERAL GREEN WALL", "Green wall of creepers on the fabricated compound wall."],
                ["SERVICE PATIO", "Service patio outside the kitchen with VM Zinc roof (Made in France), underside cladded with Ritika Wood, Lapato-finish granite flooring, service counter and sink."],
                ["WATER BODY", "Fully completed water-sheet feature with textured and polished granite cladding."],
                ["GLASS RAILING", "Frameless railing with 16.89 mm Sentry laminated safety glass, silver-anodised aluminium bottom runner and SS 304 satin-finish handrail."],
                ["PLASTER", "External plaster with grooves."],
                ["SHERA BOARD WITH LIGHTING", "Cassia Shera wooden planks, size 8 × 150 × 3000 mm."],
                ["GARAGE", "CAME motorised garage door, GO Italia model or similar, with concrete flooring."],
                ["DG BACKUP", "DG backup line provided through the panel in the parking garage."],
                ["WATER & ELECTRIC METER", "Water and electricity meters provided in the villa."],
                ["TERRACE RAINWATER PIPING", "Supreme / Finolex / equivalent UPVC piping."],
                ["PAVERS", "200 × 100 mm red-colour grit-finish paver flooring."],
                ["WATER SUPPLY", "Supreme HDPE piping up to the shaft, with take-off point at the bottom of the shaft."],
                ["DRAINAGE", "Supreme drainage system."],
                ["SWIMMING POOL", "Fully developed swimming pool with filter unit."],
                ["SERVICE LADDER", "MS ladder fixed to the wall for service access to the terrace."]
            ]
        }
    };

    function createDetailRow(label, value) {
        const row = document.createElement("div");
        row.className = "villa-spec-row";

        const heading = document.createElement("div");
        heading.className = "villa-spec-heading";
        heading.textContent = label;

        const description = document.createElement("div");
        description.className = "villa-spec-description";
        description.textContent = value;

        row.append(heading, description);
        return row;
    }

    function closeVillaModal() {
        if (!villaDetailPanel) return;

        villaDetailPanel.hidden = true;
        villaDetailPanel.setAttribute("aria-hidden", "true");
        document.body.classList.remove("villa-modal-open");

        if (lastVillaTrigger) lastVillaTrigger.focus();
    }

    function showVillaDetails(villaKey, trigger) {
        const villa = villaInformation[villaKey];

        if (!villa || !villaDetailPanel || !villaDetailTitle || !villaDetailText) {
            return;
        }

        lastVillaTrigger = trigger || document.activeElement;
        villaDetailTitle.textContent = villa.title;

        if (villaDetailVisual) {
            if (villaDetailVisual.tagName === "IMG") {
                villaDetailVisual.alt = villa.title + " - YOO Villas";
            } else {
                villaDetailVisual.textContent = villa.title;
            }
        }

        villaDetailText.replaceChildren();

        const summary = document.createElement("div");
        summary.className = "villa-summary";

        [
            ["Configuration", villa.configuration],
            ["Plot Area", villa.plot],
            ["Carpet Area", villa.carpet],
            ["Feature", villa.feature]
        ].forEach(([label, value]) => {
            summary.appendChild(createDetailRow(label, value));
        });

        villaDetailText.appendChild(summary);

        const heading = document.createElement("h4");
        heading.className = "villa-spec-section-title";
        heading.textContent = "EXTERNAL SPECIFICATIONS";
        villaDetailText.appendChild(heading);

        const specificationList = document.createElement("div");
        specificationList.className = "villa-specification-list";

        villa.specifications.forEach(([label, description], index) => {
            specificationList.appendChild(
                createDetailRow(
                    String(index + 1).padStart(2, "0") + ". " + label,
                    description
                )
            );
        });

        villaDetailText.appendChild(specificationList);

        villaDetailPanel.hidden = false;
        villaDetailPanel.setAttribute("aria-hidden", "false");
        document.body.classList.add("villa-modal-open");

        if (closeVillaDetails) closeVillaDetails.focus();
    }

    document.querySelectorAll(".villa-card[data-villa]").forEach(card => {
        card.addEventListener("click", () => {
            showVillaDetails(card.dataset.villa, card);
        });
    });

    if (closeVillaDetails) {
        closeVillaDetails.addEventListener("click", closeVillaModal);
    }

    if (villaDetailPanel) {
        villaDetailPanel.addEventListener("click", event => {
            if (event.target === villaDetailPanel) {
                closeVillaModal();
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            villaDetailPanel &&
            !villaDetailPanel.hidden
        ) {
            closeVillaModal();
        }
    });

    // SCROLL REVEAL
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
            const animationObserver = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    } else {
                        entry.target.classList.remove("is-visible");
                    }
                });
            }, {
                root: main,
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px"
            });

            animatedElements.forEach(element => animationObserver.observe(element));

        } else {
            animatedElements.forEach(element => element.classList.add("is-visible"));
        }
    }

    document.body.classList.add("website-loaded");

    console.log("PANCHSHIL YOO Villas Loaded Successfully");
});