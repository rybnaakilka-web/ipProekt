
document.addEventListener("DOMContentLoaded", function () {

    const modal = document.getElementById("dishModal");
    const modalClose = document.querySelector(".modal-close");
    const dishCards = document.querySelectorAll(".dish-card");
    const scrollButton = document.querySelector(".scroll-to-top");

    // =====================================
    // СЛАЙДЕРЫ
    // =====================================

    const sliders = document.querySelectorAll(".menu-slider");

    sliders.forEach(slider => {

        const track = slider.querySelector(".dishes-track");
        const windowElement = slider.querySelector(".slider-window");

        const prevBtn = slider.querySelector(".slider-prev");
        const nextBtn = slider.querySelector(".slider-next");

        let currentTranslate = 0;

        // Получение расстояния между карточками
        function getGap() {
            return parseFloat(getComputedStyle(track).gap) || 0;
        }

        // Максимальное расстояние перемещения
        function getMaxTranslate() {
            return Math.max(
                0,
                track.scrollWidth - windowElement.clientWidth
            );
        }

        // Обновление положения слайдера
        function updateSlider() {

            const maxTranslate = getMaxTranslate();

            currentTranslate = Math.max(
                0,
                Math.min(currentTranslate, maxTranslate)
            );

            track.style.transform =
                `translateX(-${currentTranslate}px)`;

            // Состояние стрелок
            prevBtn.disabled = currentTranslate <= 0;

            nextBtn.disabled =
                currentTranslate >= maxTranslate - 1;
        }

        // Перемещение слайдера
        function moveSlide(direction) {

            const card = track.querySelector(".dish-card");

            if (!card) return;

            const cardWidth = card.getBoundingClientRect().width;
            const gap = getGap();

            const step = cardWidth + gap;

            if (direction === "next") {
                currentTranslate += step;
            }

            if (direction === "prev") {
                currentTranslate -= step;
            }

            updateSlider();
        }

        // Обработчики стрелок
        prevBtn.addEventListener("click", function () {
            moveSlide("prev");
        });

        nextBtn.addEventListener("click", function () {
            moveSlide("next");
        });

        // Пересчет при изменении размера окна
        window.addEventListener("resize", function () {

            currentTranslate = 0;

            track.style.transform = "translateX(0px)";

            updateSlider();
        });

        // Начальная настройка
        updateSlider();

    });


    // =====================================
    // МОДАЛЬНОЕ ОКНО
    // =====================================

    function openDishModal(card) {

        if (!modal) return;

        const image = card.querySelector(".dish-image img");
        const title = card.querySelector(".dish-content h3");
        const description = card.querySelector(".dish-content p");
        const price = card.querySelector(".dish-price");

        if (!image || !title) return;

        const els = {
            img: document.getElementById("modalImage"),
            title: document.getElementById("modalTitle"),
            desc: document.getElementById("modalDescription"),
            comp: document.getElementById("modalComposition"),
            weight: document.getElementById("modalWeight"),
            prot: document.getElementById("modalProteins"),
            fat: document.getElementById("modalFats"),
            carb: document.getElementById("modalCarbs"),
            cal: document.getElementById("modalCalories"),
            nutr: document.getElementById("modalNutrition"),
            price: document.getElementById("modalPrice")
        };

        if (els.img) {
            els.img.src = image.src;
            els.img.alt = image.alt;
        }

        if (els.title)
            els.title.textContent =
                card.dataset.title || title.textContent.trim();

        if (els.desc)
            els.desc.textContent =
                card.dataset.description || description?.textContent.trim();

        if (els.comp)
            els.comp.textContent =
                card.dataset.composition || "Информация уточняется";

        if (els.weight)
            els.weight.innerHTML =
                `Масса порции: <strong>${card.dataset.weight || "-"}</strong>`;

        if (els.prot)
            els.prot.textContent = card.dataset.proteins || "-";

        if (els.fat)
            els.fat.textContent = card.dataset.fats || "-";

        if (els.carb)
            els.carb.textContent = card.dataset.carbs || "-";

        if (els.cal)
            els.cal.textContent = card.dataset.calories || "-";

        if (els.nutr)
            els.nutr.textContent = card.dataset.nutrition || "";

        if (els.price)
            els.price.textContent =
                card.dataset.price || price?.textContent.trim();

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

        document.body.classList.add("modal-open");
    }

    function closeDishModal() {

        if (!modal) return;

        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("modal-open");
    }

    dishCards.forEach(card => {

        card.addEventListener("click", function () {
            openDishModal(card);
        });

        card.addEventListener("keydown", function (e) {

            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();

                openDishModal(card);
            }

        });

    });

    if (modalClose) {
        modalClose.addEventListener("click", closeDishModal);
    }

    if (modal) {

        modal.addEventListener("click", function (e) {

            if (e.target === modal) {
                closeDishModal();
            }

        });

    }

    document.addEventListener("keydown", function (e) {

        if (e.key === "Escape") {
            closeDishModal();
        }

    });


    // =====================================
    // КНОПКА ПРОКРУТКИ НАВЕРХ
    // =====================================

    if (scrollButton) {

        const toggle = function () {

            scrollButton.classList.toggle(
                "visible",
                window.scrollY > 300
            );

        };

        window.addEventListener("scroll", toggle);

        scrollButton.addEventListener("click", function () {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

        toggle();
    }
    // =====================================
    // Мобильное меню (Бургер) - Перенесено из script.js
    // =====================================
    const menuToggle = document.getElementById('menuToggle');
    const navigation = document.getElementById('navigation');

    if (menuToggle && navigation) {
        menuToggle.addEventListener('click', () => {
            const opened = navigation.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', String(opened));
        });

        navigation.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navigation.classList.remove('is-open');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }
});
