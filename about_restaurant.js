document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ÀÍÈÌÀÖÈß ÏÐÈ ÏÐÎÊÐÓÒÊÅ
    // =====================================

    const revealElements = document.querySelectorAll(
        "[data-reveal]"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (
        "IntersectionObserver" in window &&
        !reducedMotion.matches
    ) {

        document.documentElement.classList.add(
            "about-reveal"
        );

        const revealObserver = new IntersectionObserver(
            (entries) => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    entry.target.classList.add(
                        "is-visible"
                    );

                    // Àíèìàöèÿ ïðîèãðûâàåòñÿ òîëüêî îäèí ðàç

                    revealObserver.unobserve(
                        entry.target
                    );

                });

            },
            {
                threshold: 0.12
            }
        );

        revealElements.forEach(element => {

            revealObserver.observe(element);

        });

    }


    // =====================================
    // ÌÎÁÈËÜÍÎÅ ÌÅÍÞ
    // =====================================

    const menuToggle = document.getElementById(
        "menuToggle"
    );

    const navigation = document.getElementById(
        "navigation"
    );

    if (menuToggle && navigation) {

        function closeMenu() {

            navigation.classList.remove("is-open");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );

        }

        menuToggle.addEventListener("click", () => {

            const opened = navigation.classList.toggle(
                "is-open"
            );

            menuToggle.setAttribute(
                "aria-expanded",
                String(opened)
            );

        });

        navigation.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", closeMenu);

        });

        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {

                closeMenu();

            }

        });

    }


    // =====================================
    // ÈÍÄÈÊÀÒÎÐ ÏÐÎÊÐÓÒÊÈ ÑÒÐÀÍÈÖÛ
    // =====================================

    const readingProgress = document.getElementById(
        "readingProgress"
    );

    let scheduled = false;

    function updateReadingProgress() {

        scheduled = false;

        const scrollTop = window.scrollY;

        const documentHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress = documentHeight > 0
            ? Math.max(
                0,
                Math.min(1, scrollTop / documentHeight)
            )
            : 0;

        if (readingProgress) {

            readingProgress.style.transform =
                `scaleX(${progress})`;

        }

    }

    function scheduleProgress() {

        if (!scheduled) {

            scheduled = true;

            requestAnimationFrame(
                updateReadingProgress
            );

        }

    }

    window.addEventListener(
        "scroll",
        scheduleProgress,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        scheduleProgress
    );

    window.addEventListener(
        "load",
        scheduleProgress
    );

    document.querySelectorAll(".fact").forEach(fact => {

        fact.addEventListener(
            "toggle",
            scheduleProgress
        );

    });

    updateReadingProgress();


    // =====================================
    // ÔÎÒÎÃÀËÅÐÅß
    // =====================================

    const gallerySlides = Array.from(
        document.querySelectorAll(".gallery-slide")
    );

    const galleryPrev = document.getElementById(
        "galleryPrev"
    );

    const galleryNext = document.getElementById(
        "galleryNext"
    );

    const galleryCount = document.getElementById(
        "galleryCount"
    );

    let currentSlide = 0;

    function showGallerySlide(index) {

        if (!gallerySlides.length) return;

        // Öèêëè÷åñêîå ïåðåêëþ÷åíèå

        currentSlide =
            (index + gallerySlides.length) %
            gallerySlides.length;

        gallerySlides.forEach((slide, i) => {

            const active = i === currentSlide;

            slide.classList.toggle(
                "is-active",
                active
            );

            slide.setAttribute(
                "aria-hidden",
                String(!active)
            );

        });

        // Îáíîâëåíèå ñ÷¸ò÷èêà

        if (galleryCount) {

            const current = String(
                currentSlide + 1
            ).padStart(2, "0");

            const total = String(
                gallerySlides.length
            ).padStart(2, "0");

            galleryCount.textContent =
                `${current} / ${total}`;

        }

    }

    if (galleryPrev) {

        galleryPrev.addEventListener("click", () => {

            showGallerySlide(currentSlide - 1);

        });

    }

    if (galleryNext) {

        galleryNext.addEventListener("click", () => {

            showGallerySlide(currentSlide + 1);

        });

    }


    // =====================================
    // ÓÏÐÀÂËÅÍÈÅ ÃÀËÅÐÅÅÉ Ñ ÊËÀÂÈÀÒÓÐÛ
    // =====================================

    const gallery = document.querySelector(
        ".gallery-stage"
    );

    if (gallery) {

        gallery.addEventListener("keydown", event => {

            if (event.key === "ArrowLeft") {

                event.preventDefault();

                showGallerySlide(currentSlide - 1);

            }

            if (event.key === "ArrowRight") {

                event.preventDefault();

                showGallerySlide(currentSlide + 1);

            }

        });

    }

    showGallerySlide(0);

});

// =====================================
// ÊÍÎÏÊÀ ÏÐÎÊÐÓÒÊÈ ÍÀÂÅÐÕ
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const scrollButton = document.getElementById(
        "scrollToTop"
    );

    if (!scrollButton) return;

    function toggleScrollButton() {

        scrollButton.classList.toggle(
            "visible",
            window.scrollY > 300
        );

    }

    window.addEventListener(
        "scroll",
        toggleScrollButton,
        { passive: true }
    );

    scrollButton.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? "auto" : "smooth"
        });

    });

    toggleScrollButton();

});