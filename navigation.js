(() => {
    const nav = document.querySelector('.header .navigation');

    if (!nav) return;

    const links = [...nav.querySelectorAll('a[href]')];

    const page = url => {
        const path = new URL(url, location.href).pathname;

        return path.endsWith('/')
            ? 'index.html'
            : path.split('/').pop();
    };

    const current = page(location.href);

    const active = links.find(
        link => page(link.href) === current
    );

    links.forEach(link => {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
    });

    if (!active) return;

    active.setAttribute('aria-current', 'page');

    // Создаём красную линию
    const line = document.createElement('span');

    line.className = 'nav-indicator no-transition';
    line.setAttribute('aria-hidden', 'true');

    nav.append(line);

    const mobile = matchMedia('(max-width: 850px)');

    const reduced = matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    const key = 'most-nav-transition';

    let previous;

    // Получаем предыдущую активную страницу
    try {
        const saved = JSON.parse(
            sessionStorage.getItem(key) || 'null'
        );

        sessionStorage.removeItem(key);

        if (
            saved &&
            saved.to === current &&
            Date.now() - saved.time < 15000
        ) {
            previous = saved.from;
        }
    } catch (_) { }

    // Перемещение и изменение ширины линии
    function move(link) {
        const rect = link.getBoundingClientRect();

        const position =
            rect.left - nav.getBoundingClientRect().left;

        line.style.transform = `translateX(${position}px)`;
        line.style.width = `${rect.width}px`;
    }

    // Подчёркивание на мобильных устройствах
    function measureMobile() {
        const range = document.createRange();

        range.selectNodeContents(active);

        const width = range.getBoundingClientRect().width;

        if (width) {
            active.style.setProperty(
                '--nav-text-width',
                `${width}px`
            );
        }
    }

    // Обновление положения индикатора
    function sync(animate = false) {
        if (mobile.matches) {
            measureMobile();
            return;
        }

        if (!nav.getBoundingClientRect().width) return;

        line.classList.add('no-transition');

        const from =
            animate &&
            !reduced.matches &&
            links.find(
                link => page(link.href) === previous
            );

        move(from || active);

        nav.classList.add('has-indicator');

        line.getBoundingClientRect();

        line.classList.remove('no-transition');

        if (from && from !== active) {
            requestAnimationFrame(() => move(active));
        }
    }

    // Запоминаем положение перед переходом
    links.forEach(link => {
        link.addEventListener('click', event => {
            if (
                event.button !== 0 ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey ||
                link.target === '_blank'
            ) {
                return;
            }

            if (page(link.href) === current) return;

            try {
                sessionStorage.setItem(
                    key,
                    JSON.stringify({
                        from: current,
                        to: page(link.href),
                        time: Date.now()
                    })
                );
            } catch (_) { }
        });
    });

    // Запуск анимации после загрузки шрифтов
    if (document.fonts) {
        document.fonts.ready.then(() => sync(true));
    } else {
        sync(true);
    }

    // Пересчёт при изменении размера окна
    window.addEventListener('resize', () => sync());

    // Обработка возврата на страницу
    window.addEventListener('pageshow', event => {
        if (event.persisted) sync();
    });

    // Поддержка мобильного меню
    const toggle = document.querySelector(
        '.header .menu-toggle'
    );

    if (toggle) {
        toggle.addEventListener('click', () => {
            requestAnimationFrame(measureMobile);
        });
    }
})();

// =====================================
// ИНДИКАТОР ПРОКРУТКИ НА ВСЕХ СТРАНИЦАХ
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const header = document.querySelector(".header");

    if (!header) return;

    // Если индикатор уже существует, не дублируем его

    if (header.querySelector("#readingProgress")) return;

    // Создаём контейнер индикатора

    const progressContainer = document.createElement("div");

    progressContainer.className = "reading-progress";

    progressContainer.setAttribute("aria-hidden", "true");

    // Создаём красную полоску

    const progressBar = document.createElement("span");

    progressBar.id = "readingProgress";

    progressContainer.appendChild(progressBar);

    header.appendChild(progressContainer);

    // Рассчитываем процент прокрутки страницы

    function updateProgress() {

        const scrollTop = window.scrollY;

        const scrollHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress = scrollHeight > 0
            ? Math.max(0, Math.min(1, scrollTop / scrollHeight))
            : 0;

        progressBar.style.transform =
            `scaleX(${progress})`;

    }

    window.addEventListener("scroll", updateProgress, {
        passive: true
    });

    window.addEventListener("resize", updateProgress);

    window.addEventListener("load", updateProgress);

    // Пересчёт при изменении высоты содержимого

    if ("ResizeObserver" in window) {

        const observer = new ResizeObserver(updateProgress);

        observer.observe(document.body);

    }

    updateProgress();

});

// =====================================
// МОДАЛЬНОЕ ОКНО БРОНИРОВАНИЯ
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    // Находим кнопку бронирования в хедере

    const bookingButtons = document.querySelectorAll(
        ".header .button--header, [data-booking]"
    );

    if (!bookingButtons.length) return;

    if (document.getElementById("bookingModal")) return;


    // =====================================
    // СОЗДАЁМ HTML ФОРМЫ
    // =====================================

    const bookingModal = document.createElement("dialog");

    bookingModal.className = "booking-modal";
    bookingModal.id = "bookingModal";

    bookingModal.setAttribute(
        "aria-labelledby",
        "bookingTitle"
    );

    bookingModal.innerHTML = `

        <button class="booking-close"
                type="button"
                aria-label="Закрыть окно">
            &times;
        </button>

        <div class="booking-heading">

            <span class="booking-overline">
                МОСТ
            </span>

            <h2 id="bookingTitle">
                Забронировать стол
            </h2>

            <p>
                Запланируйте свой визит
            </p>

        </div>

        <form class="booking-form" id="bookingForm">

            <!-- ПЕРВЫЙ ВОПРОС -->

            <div class="booking-field">

                <label class="booking-question"
                       for="guestCount">

                    На сколько человек вы бы хотели
                    забронировать стол?

                </label>

                <input
                    class="booking-input"
                    type="number"
                    id="guestCount"
                    name="guests"
                    min="1"
                    step="1"
                    placeholder="Количество гостей"
                    required>

            </div>


            <!-- ВТОРОЙ ВОПРОС -->

            <div class="booking-field">

                <div class="booking-question">

                    Пожалуйста, укажите дату и время,
                    на которое вы планируете визит к нам

                </div>

                <div class="booking-date-time">

                    <label class="booking-small-label">

                        Дата

                        <input
                            class="booking-input"
                            type="date"
                            id="bookingDate"
                            name="date"
                            required>

                    </label>

                    <label class="booking-small-label">

                        Время

                        <input
                            class="booking-input"
                            type="time"
                            id="bookingTime"
                            name="time"
                            required>

                    </label>

                </div>

            </div>


            <!-- ТРЕТИЙ ВОПРОС -->

            <div class="booking-field">

                <div class="booking-question">

                    Укажите контактные данные
                    для обратной связи с вами
                    (email/тел.)

                </div>

                <input
                    class="booking-input"
                    type="email"
                    id="bookingEmail"
                    name="email"
                    aria-label="Электронная почта"
                    placeholder="Введите почту"
                    autocomplete="email">

                <div class="booking-or">
                    или
                </div>

                <input
                    class="booking-input"
                    type="tel"
                    id="bookingPhone"
                    name="phone"
                    aria-label="Номер телефона"
                    placeholder="Введите номер телефона"
                    autocomplete="tel">

            </div>


            <!-- КНОПКА ОТПРАВКИ -->

            <button type="submit"
                    class="booking-submit">

                Отправить заявку

            </button>

            <p class="booking-note">
                Демонстрационная форма. Отправка пока не подключена.
            </p>

            <p class="booking-status"
               id="bookingStatus"
               role="status"></p>

        </form>

    `;

    document.body.appendChild(bookingModal);


    // =====================================
    // НАХОДИМ ЭЛЕМЕНТЫ ФОРМЫ
    // =====================================

    const bookingClose = bookingModal.querySelector(
        ".booking-close"
    );

    const bookingForm = document.getElementById(
        "bookingForm"
    );

    const bookingDate = document.getElementById(
        "bookingDate"
    );

    const bookingTime = document.getElementById(
        "bookingTime"
    );

    const bookingEmail = document.getElementById(
        "bookingEmail"
    );

    const bookingPhone = document.getElementById(
        "bookingPhone"
    );

    const bookingStatus = document.getElementById(
        "bookingStatus"
    );


    // =====================================
    // ЗАПРЕЩАЕМ ВЫБИРАТЬ ПРОШЕДШИЕ ДАТЫ
    // =====================================

    function setMinimumDate() {

        const today = new Date();

        const year = today.getFullYear();

        const month = String(
            today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            today.getDate()
        ).padStart(2, "0");

        bookingDate.min = `${year}-${month}-${day}`;

    }


    // =====================================
    // ОТКРЫТИЕ ОКНА
    // =====================================

    function openBooking(event) {

        event.preventDefault();

        if (bookingModal.open) return;

        setMinimumDate();

        bookingStatus.textContent = "";

        bookingModal.showModal();

        document.body.classList.add("booking-open");

    }

    bookingButtons.forEach(button => {

        button.addEventListener(
            "click",
            openBooking
        );

    });


    // =====================================
    // ЗАКРЫТИЕ ОКНА
    // =====================================

    function closeBooking() {

        if (
            !bookingModal.open ||
            bookingModal.classList.contains("is-closing")
        ) return;

        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {

            bookingModal.close();

            return;

        }

        // Запускаем анимацию закрытия

        bookingModal.classList.add("is-closing");

        // Закрываем окно после завершения анимации

        setTimeout(function () {

            bookingModal.close();

            bookingModal.classList.remove("is-closing");

        }, 350);

    }

    bookingModal.addEventListener("cancel", function (event) {

        event.preventDefault();

        closeBooking();

    });

    bookingClose.addEventListener(
        "click",
        closeBooking
    );

    // Возвращаем прокрутку после закрытия

    bookingModal.addEventListener("close", function () {

        document.body.classList.remove("booking-open");

    });

    // Закрытие при нажатии за пределами окна

    bookingModal.addEventListener("click", function (event) {

        const rect = bookingModal.getBoundingClientRect();

        const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (event.target === bookingModal && outside) {

            closeBooking();

        }

    });


    // =====================================
    // СБРОС ОШИБОК ПРИ ИЗМЕНЕНИИ ПОЛЕЙ
    // =====================================

    bookingEmail.addEventListener("input", function () {

        bookingEmail.setCustomValidity("");

        bookingPhone.setCustomValidity("");

    });

    bookingPhone.addEventListener("input", function () {

        bookingEmail.setCustomValidity("");

        bookingPhone.setCustomValidity("");

    });

    bookingDate.addEventListener("input", function () {

        bookingDate.setCustomValidity("");

        bookingTime.setCustomValidity("");

    });

    bookingTime.addEventListener("input", function () {

        bookingTime.setCustomValidity("");

    });


    // =====================================
    // ПРОВЕРКА И ОТПРАВКА ФОРМЫ
    // =====================================

    bookingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        bookingStatus.textContent = "";

        const email = bookingEmail.value.trim();

        const phone = bookingPhone.value.trim();


        // Проверяем наличие хотя бы одного контакта

        if (!email && !phone) {

            bookingEmail.setCustomValidity(
                "Укажите электронную почту или номер телефона."
            );

            bookingEmail.reportValidity();

            return;

        }


        // Проверяем номер телефона, если он указан

        if (phone) {

            const digits = phone.replace(/\D/g, "");

            if (
                digits.length < 7 ||
                digits.length > 15
            ) {

                bookingPhone.setCustomValidity(
                    "Пожалуйста, укажите корректный номер телефона."
                );

                bookingPhone.reportValidity();

                return;

            }

        }


        // Проверяем, что выбранное время ещё не прошло

        const selectedDateTime = new Date(
            `${bookingDate.value}T${bookingTime.value}`
        );

        if (selectedDateTime <= new Date()) {

            bookingTime.setCustomValidity(
                "Пожалуйста, выберите время в будущем."
            );

            bookingTime.reportValidity();

            return;

        }


        // Временный режим до подключения сервера

        bookingStatus.textContent =
            "Все поля заполнены корректно. " +
            "Отправка заявки пока не подключена.";

    });

});