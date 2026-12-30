const dishes = [
    {
        name: 'Томлёная говядина',
        category: 'ВЫБОР ШЕФ-ПОВАРА',
        description: 'Нежная говядина, картофельный крем, сезонные овощи и насыщенный соус демиглас.',
        price: '940 ₽',
        image: 'image/блюдо с мясом.jpg',
        alt: 'Блюдо с мясом'
    },
    {
        name: 'Паста с морепродуктами',
        category: 'СЕЗОННОЕ ПРЕДЛОЖЕНИЕ',
        description: 'Паста ручной работы, креветки, мидии, томаты черри и лёгкий сливочный соус.',
        price: '890 ₽',
        image: 'image/паста с морепродуктами.jpg',
        alt: 'Паста с морепродуктами'
    },
    {
        name: 'Авторский десерт',
        category: 'СЛАДКОЕ НАСТРОЕНИЕ',
        description: 'Воздушный крем, ягодный мусс, хрустящая текстура и свежие сезонные ягоды.',
        price: '760 ₽',
        image: 'image/авторский десерт.jpg',
        alt: 'Авторский десерт'
    },
    {
        name: 'Запечённый лосось',
        category: 'ХИТ ПРОДАЖ',
        description: 'Филе лосося, зелёные овощи, лимонное масло и ароматные травы.',
        price: '940 ₽',
        image: 'image/лосось.jpg',
        alt: 'Лосось'
    }
];

const track = document.getElementById('dishTrack');
const counter = document.getElementById('sliderCounter');
const progress = document.getElementById('sliderProgress');
let activeIndex = 0;
let isAnimating = false; // Блокировка частых кликов

// Создаем DOM-элементы один раз при загрузке
function initSlider() {
    track.innerHTML = '';
    dishes.forEach((dish) => {
        const card = document.createElement('article');
        card.className = 'dish-card';
        card.innerHTML = `
            <div class="dish-card__image">
                <img src="${dish.image}" alt="${dish.alt}">
            </div>
            <div class="dish-card__info">
                <div>
                    <span class="dish-card__eyebrow">${dish.category}</span>
                    <h3 class="dish-card__title">${dish.name}</h3>
                    <p class="dish-card__description">${dish.description}</p>
                </div>
                <span class="dish-card__price">${dish.price}</span>
            </div>`;
        track.appendChild(card);
    });

    updateSliderState('init');
}

function updateSliderState(direction) {
    const cards = Array.from(track.querySelectorAll('.dish-card'));

    // Очищаем все классы состояний
    cards.forEach(card => {
        card.className = 'dish-card';
    });

    // Вычисляем индексы
    const prevIndex = (activeIndex - 1 + dishes.length) % dishes.length;
    const nextIndex = (activeIndex + 1) % dishes.length;

    // Назначаем базовые позиции
    cards[activeIndex].classList.add('is-active');
    cards[prevIndex].classList.add('is-prev');
    cards[nextIndex].classList.add('is-next');

    // Добавляем анимационные классы в зависимости от направления
    // Это нужно, если вы захотите добавить сложные keyframe-анимации в будущем.
    // Сейчас CSS transition справляется отлично, но классы оставляем для порядка.
    if (direction === 'next') {
        cards[activeIndex].classList.add('anim-enter-right');
        cards[prevIndex].classList.add('anim-exit-left');
    } else if (direction === 'prev') {
        cards[activeIndex].classList.add('anim-enter-left');
        cards[nextIndex].classList.add('anim-exit-right');
    } else if (direction === 'init') {
        cards[activeIndex].classList.add('anim-enter-right');
    }

    // Обновляем UI счетчика
    counter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(dishes.length).padStart(2, '0')}`;
    progress.style.width = `${((activeIndex + 1) / dishes.length) * 100}%`;
}

function changeDish(direction) {
    if (isAnimating) return;
    isAnimating = true;

    if (direction === 'next') {
        activeIndex = (activeIndex + 1) % dishes.length;
    } else {
        activeIndex = (activeIndex - 1 + dishes.length) % dishes.length;
    }

    updateSliderState(direction);

    // Разблокируем клики после завершения анимации (0.8s в CSS)
    setTimeout(() => {
        isAnimating = false;
        // Убираем временные анимационные классы
        const cards = Array.from(track.querySelectorAll('.dish-card'));
        cards.forEach(c => {
            c.classList.remove('anim-enter-right', 'anim-enter-left', 'anim-exit-left', 'anim-exit-right');
        });
    }, 800);
}

// Привязка событий
document.getElementById('prevDish').addEventListener('click', () => changeDish('prev'));
document.getElementById('nextDish').addEventListener('click', () => changeDish('next'));

// Мобильное меню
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

// Обработка кеша браузера
window.addEventListener('pageshow', () => {
    const intro = document.getElementById('intro');
    if (intro) intro.classList.add('intro-ready');
});

// Запуск
initSlider();

document.addEventListener("DOMContentLoaded", function () {

    const chat = document.getElementById("restaurantChat");
    const closeButton = document.getElementById("chatClose");
    const launcher = document.getElementById("chatLauncher");

    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");
    const chatMessages = document.getElementById("chatMessages");

    if (!chat) return;

    const questions = Array.from(
        chat.querySelectorAll(".chat-question")
    );

    const fallback = document.getElementById(
        "chatFallback"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    // =====================================
    // CHAT OPEN
    // =====================================

    function openChat() {

        chat.classList.remove("is-closing");

        chat.hidden = false;

        launcher.hidden = true;

        scrollMessages();

    }


    // =====================================
    // AUTO OPEN AFTER 5 SECONDS
    // =====================================

    setTimeout(function autoOpen() {

        const bookingModal = document.getElementById(
            "bookingModal"
        );

        if (bookingModal && bookingModal.open) {

            setTimeout(autoOpen, 500);

            return;

        }

        openChat();

    }, 5000);


    // =====================================
    // CHAT CLOSE
    // =====================================

    function closeChat() {

        if (
            chat.hidden ||
            chat.classList.contains("is-closing")
        ) return;

        chat.classList.add("is-closing");

        const duration = reducedMotion.matches
            ? 0
            : 350;

        setTimeout(function () {

            chat.hidden = true;

            chat.classList.remove("is-closing");

            launcher.hidden = false;

        }, duration);

    }

    closeButton.addEventListener("click", closeChat);

    launcher.addEventListener("click", openChat);


    // =====================================
    // MESSAGE SCROLL
    // =====================================

    function scrollMessages() {

        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    }


    // =====================================
    // CREATE MESSAGE
    // =====================================

    function addMessage(text, type) {

        const message = document.createElement("div");

        message.className =
            `chat-message chat-message--${type}`;

        message.textContent = text;

        chatMessages.appendChild(message);

        scrollMessages();

        return message;

    }


    // =====================================
    // BOT REPLY
    // =====================================

    function replyToQuestion(question) {

        if (!question) {

            addMessage(
                fallback.textContent.trim(),
                "bot"
            );

            return;

        }

        const message = addMessage(
            question.dataset.reply,
            "bot"
        );

        if (question.dataset.href) {

            const link = document.createElement("a");

            link.className = "chat-action";

            link.href = question.dataset.href;

            link.textContent =
                question.dataset.actionLabel;

            message.appendChild(
                document.createElement("br")
            );

            message.appendChild(link);

        }

        if (question.dataset.action === "booking") {

            const button = document.createElement("button");

            button.className = "chat-action";

            button.type = "button";

            button.textContent =
                question.dataset.actionLabel;

            button.addEventListener("click", function () {

                const bookingButton = document.querySelector(
                    ".header .button--header"
                );

                if (bookingButton) {

                    bookingButton.click();

                }

            });

            message.appendChild(
                document.createElement("br")
            );

            message.appendChild(button);

        }

        scrollMessages();

    }


    // =====================================
    // QUICK QUESTIONS
    // =====================================

    questions.forEach(function (question) {

        question.addEventListener("click", function () {

            addMessage(
                question.textContent.trim(),
                "user"
            );

            setTimeout(function () {

                replyToQuestion(question);

            }, 500);

        });

    });


    // =====================================
    // CUSTOM MESSAGE
    // =====================================

    chatForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const text = chatInput.value.trim();

        if (!text) return;

        addMessage(text, "user");

        chatInput.value = "";

        const normalizedText = text.toLowerCase();

        const matchedQuestion = questions.find(function (question) {

            const keywords =
                question.dataset.keywords.split("|");

            return keywords.some(function (keyword) {

                return normalizedText.includes(
                    keyword.toLowerCase()
                );

            });

        });

        setTimeout(function () {

            replyToQuestion(matchedQuestion);

        }, 500);

    });

});