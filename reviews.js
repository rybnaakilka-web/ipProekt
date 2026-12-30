document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // GET REVIEWS DATA
    // =====================================

    const dataElement = document.getElementById("reviewsData");

    const container = document.getElementById("reviewsContainer");

    if (!dataElement || !container) return;

    const reviews = JSON.parse(dataElement.textContent);

    const listButton = document.getElementById("listView");
    const gridButton = document.getElementById("gridView");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    // =====================================
    // CREATE STARS
    // =====================================

    function createStars(rating) {

        return "\u2605".repeat(rating) +
            "\u2606".repeat(5 - rating);

    }


    // =====================================
    // AVERAGE RATING
    // =====================================

    const totalRating = reviews.reduce(function (sum, review) {

        return sum + review.rating;

    }, 0);

    const average = reviews.length
        ? totalRating / reviews.length
        : 0;

    document.getElementById("reviewsAverage").textContent =
        average.toFixed(1).replace(".", ",");

    document.getElementById("reviewsAverageStars").textContent =
        createStars(Math.round(average));

    document.getElementById("reviewsCount").textContent =
        reviews.length;


    // =====================================
    // CREATE REVIEW CARDS
    // =====================================

    function createReviewCard(review) {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "review-card";


        const user = document.createElement("span");

        user.className = "review-user";


        const avatar = document.createElement("span");

        avatar.className = "review-avatar";

        avatar.setAttribute("aria-hidden", "true");


        const info = document.createElement("span");

        info.className = "review-user-info";


        const name = document.createElement("span");

        name.className = "review-name";
        name.textContent = review.name;


        const stars = document.createElement("span");

        stars.className = "review-stars";
        stars.textContent = createStars(review.rating);

        stars.setAttribute(
            "aria-label",
            `${review.rating} / 5`
        );


        const date = document.createElement("span");

        date.className = "review-date";
        date.textContent = review.date;


        info.appendChild(name);
        info.appendChild(stars);
        info.appendChild(date);

        user.appendChild(avatar);
        user.appendChild(info);


        const text = document.createElement("span");

        text.className = "review-text";
        text.textContent = review.text;


        const more = document.createElement("span");

        more.className = "review-more";
        more.textContent =
            container.dataset.openLabel + " \u2197";


        card.appendChild(user);
        card.appendChild(text);
        card.appendChild(more);


        card.addEventListener("click", function () {

            openReview(review);

        });

        return card;

    }


    reviews.forEach(function (review) {

        container.appendChild(
            createReviewCard(review)
        );

    });


    // =====================================
    // VIEW SWITCHER
    // =====================================

    function setView(view) {

        const isList = view === "list";

        container.classList.toggle(
            "reviews-list",
            isList
        );

        container.classList.toggle(
            "reviews-grid",
            !isList
        );

        listButton.classList.toggle(
            "is-active",
            isList
        );

        gridButton.classList.toggle(
            "is-active",
            !isList
        );

        listButton.setAttribute(
            "aria-pressed",
            String(isList)
        );

        gridButton.setAttribute(
            "aria-pressed",
            String(!isList)
        );


        // Save selected view

        try {

            localStorage.setItem(
                "mostReviewsView",
                view
            );

        } catch (_) { }


        // Restart card animations

        const cards = container.querySelectorAll(
            ".review-card"
        );

        cards.forEach(function (card) {

            card.classList.remove("is-appearing");

        });

        void container.offsetWidth;

        cards.forEach(function (card, index) {

            card.style.setProperty(
                "--review-delay",
                `${Math.min(index, 9) * 40}ms`
            );

            card.classList.add("is-appearing");

        });

    }


    listButton.addEventListener("click", function () {

        setView("list");

    });


    gridButton.addEventListener("click", function () {

        setView("grid");

    });


    // =====================================
    // RESTORE SAVED VIEW
    // =====================================

    let savedView = "grid";

    try {

        const value = localStorage.getItem(
            "mostReviewsView"
        );

        if (value === "list" || value === "grid") {

            savedView = value;

        }

    } catch (_) { }

    setView(savedView);


    // =====================================
    // REVIEW MODAL
    // =====================================

    const modal = document.getElementById("reviewModal");

    const modalClose = document.getElementById(
        "reviewModalClose"
    );


    function openReview(review) {

        if (modal.open) return;

        document.getElementById(
            "modalReviewName"
        ).textContent = review.name;

        const modalStars = document.getElementById(
            "modalReviewStars"
        );

        modalStars.textContent = createStars(
            review.rating
        );

        modalStars.setAttribute(
            "aria-label",
            `${review.rating} / 5`
        );

        document.getElementById(
            "modalReviewDate"
        ).textContent = review.date;

        document.getElementById(
            "modalReviewText"
        ).textContent = review.text;


        modal.classList.remove("is-closing");

        modal.showModal();

        document.body.classList.add(
            "reviews-modal-open"
        );

    }


    // =====================================
    // CLOSE MODAL WITH ANIMATION
    // =====================================

    function closeReview() {

        if (
            !modal.open ||
            modal.classList.contains("is-closing")
        ) return;


        if (reducedMotion.matches) {

            modal.close();

            return;

        }


        modal.classList.add("is-closing");

        setTimeout(function () {

            modal.close();

            modal.classList.remove("is-closing");

        }, 350);

    }


    modalClose.addEventListener(
        "click",
        closeReview
    );


    // Restore page scrolling

    modal.addEventListener("close", function () {

        document.body.classList.remove(
            "reviews-modal-open"
        );

    });


    // Escape key

    modal.addEventListener("cancel", function (event) {

        event.preventDefault();

        closeReview();

    });


    // Click outside the modal

    modal.addEventListener("click", function (event) {

        const rect = modal.getBoundingClientRect();

        const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (
            event.target === modal &&
            outside
        ) {

            closeReview();

        }

    });


    // =====================================
    // MOBILE NAVIGATION
    // =====================================

    const toggle = document.getElementById("menuToggle");

    const navigation = document.getElementById("navigation");

    if (toggle && navigation) {

        toggle.addEventListener("click", function () {

            const opened = navigation.classList.toggle(
                "is-open"
            );

            toggle.setAttribute(
                "aria-expanded",
                String(opened)
            );

        });

        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                navigation.classList.remove("is-open");

                toggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });

        });

    }


    // =====================================
    // SCROLL TO TOP
    // =====================================

    const scrollButton = document.getElementById(
        "scrollToTop"
    );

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

            behavior: reducedMotion.matches
                ? "auto"
                : "smooth"

        });

    });

    toggleScrollButton();


    // =====================================
    // LEAVE REVIEW FORM
    // =====================================

    const leaveReviewButton = document.getElementById(
        "leaveReviewButton"
    );

    const leaveReviewModal = document.getElementById(
        "leaveReviewModal"
    );

    const leaveReviewClose = document.getElementById(
        "leaveReviewClose"
    );

    const leaveReviewForm = document.getElementById(
        "leaveReviewForm"
    );

    const reviewAuthor = document.getElementById(
        "reviewAuthor"
    );

    const reviewMessage = document.getElementById(
        "reviewMessage"
    );

    const newReviewStatus = document.getElementById(
        "newReviewStatus"
    );


    // =====================================
    // OPEN REVIEW FORM
    // =====================================

    function openLeaveReview() {

        if (leaveReviewModal.open) return;

        leaveReviewModal.classList.remove(
            "is-closing"
        );

        leaveReviewModal.showModal();

        document.body.classList.add(
            "reviews-modal-open"
        );

    }

    leaveReviewButton.addEventListener(
        "click",
        openLeaveReview
    );


    // =====================================
    // CLOSE REVIEW FORM
    // =====================================

    function closeLeaveReview() {

        if (
            !leaveReviewModal.open ||
            leaveReviewModal.classList.contains(
                "is-closing"
            )
        ) return;


        if (reducedMotion.matches) {

            leaveReviewModal.close();

            return;

        }


        leaveReviewModal.classList.add(
            "is-closing"
        );

        setTimeout(function () {

            leaveReviewModal.close();

            leaveReviewModal.classList.remove(
                "is-closing"
            );

        }, 350);

    }

    leaveReviewClose.addEventListener(
        "click",
        closeLeaveReview
    );


    // Enable page scrolling after closing

    leaveReviewModal.addEventListener(
        "close",
        function () {

            document.body.classList.remove(
                "reviews-modal-open"
            );

        }
    );


    // Escape key

    leaveReviewModal.addEventListener(
        "cancel",
        function (event) {

            event.preventDefault();

            closeLeaveReview();

        }
    );


    // Click outside the modal

    leaveReviewModal.addEventListener(
        "click",
        function (event) {

            const rect =
                leaveReviewModal.getBoundingClientRect();

            const outside =
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom;

            if (
                event.target === leaveReviewModal &&
                outside
            ) {

                closeLeaveReview();

            }

        }
    );


    // =====================================
    // UPDATE AVERAGE RATING
    // =====================================

    function updateReviewStatistics() {

        const total = reviews.reduce(
            function (sum, review) {

                return sum + review.rating;

            },
            0
        );

        const newAverage = reviews.length
            ? total / reviews.length
            : 0;

        document.getElementById(
            "reviewsAverage"
        ).textContent =
            newAverage.toFixed(1).replace(".", ",");

        document.getElementById(
            "reviewsAverageStars"
        ).textContent =
            createStars(Math.round(newAverage));

        document.getElementById(
            "reviewsCount"
        ).textContent =
            reviews.length;

    }


    // =====================================
    // ADD NEW REVIEW
    // =====================================

    leaveReviewForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const selectedRating =
                leaveReviewForm.querySelector(
                    'input[name="rating"]:checked'
                );

            const author = reviewAuthor.value.trim();

            const message = reviewMessage.value.trim();

            if (!author) {

                reviewAuthor.value = "";
                reviewAuthor.reportValidity();

                return;

            }

            if (!message) {

                reviewMessage.value = "";
                reviewMessage.reportValidity();

                return;

            }

            if (!selectedRating) return;


            // Automatic date

            const currentDate = new Date();

            const formattedDate =
                currentDate.toLocaleDateString(
                    "ru-RU",
                    {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    }
                );


            // Create new review

            const newReview = {

                name: author,

                rating: Number(
                    selectedRating.value
                ),

                date: formattedDate,

                text: message

            };


            // Add to reviews array

            reviews.unshift(newReview);


            // Create review card

            const newCard = createReviewCard(
                newReview
            );

            newCard.classList.add(
                "is-appearing"
            );


            // Display newest review first

            container.prepend(newCard);


            // Recalculate statistics

            updateReviewStatistics();


            // Reset form and close modal

            leaveReviewForm.reset();

            closeLeaveReview();

        }
    );

});