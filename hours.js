document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       НАСТРОЙКИ
    ====================================== */

    const TIMEZONE = "Europe/Moscow";

    const schedule = {
        0: { open: 12, close: 23 },
        1: { open: 12, close: 23 },
        2: { open: 12, close: 23 },
        3: { open: 12, close: 23 },
        4: { open: 12, close: 23 },
        5: { open: 12, close: 25 },
        6: { open: 12, close: 25 }
    };

    const weekdays = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];


    /* =====================================
       ЭЛЕМЕНТЫ СТРАНИЦЫ
    ====================================== */

    const statusBadge =
        document.getElementById("restaurantStatus");

    const statusText =
        document.getElementById("statusText");

    const statusTitle =
        document.getElementById("statusTitle");

    const statusDescription =
        document.getElementById("statusDescription");

    const clockHours =
        document.getElementById("clockHours");

    const clockMinutes =
        document.getElementById("clockMinutes");

    const clockSeconds =
        document.getElementById("clockSeconds");

    const currentDate =
        document.getElementById("currentDate");

    const scheduleRows =
        document.querySelectorAll(".hours-schedule-row");


    /* =====================================
       МЕСТНОЕ ВРЕМЯ РЕСТОРАНА
    ====================================== */

    const timeFormatter = new Intl.DateTimeFormat("en-GB", {

        timeZone: TIMEZONE,
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"

    });

    const dateFormatter = new Intl.DateTimeFormat("ru-RU", {

        timeZone: TIMEZONE,
        day: "numeric",
        month: "long",
        weekday: "long"

    });


    function getRestaurantTime(now) {

        const parts = timeFormatter.formatToParts(now);

        const values = {};

        parts.forEach(function (part) {

            if (part.type !== "literal") {

                values[part.type] = part.value;

            }

        });

        return {

            day: weekdays.indexOf(values.weekday),

            hours: Number(values.hour),

            minutes: Number(values.minute),

            seconds: Number(values.second)

        };

    }


    /* =====================================
       ФОРМАТИРОВАНИЕ
    ====================================== */

    function pad(value) {

        return String(value).padStart(2, "0");

    }


    function formatHour(hour) {

        return pad(hour % 24) + ":00";

    }


    function setText(element, value) {

        if (element && element.textContent !== value) {

            element.textContent = value;

        }

    }


    /* =====================================
       ВЫДЕЛЕНИЕ СЕГОДНЯШНЕГО ДНЯ
    ====================================== */

    function highlightToday(day) {

        scheduleRows.forEach(function (row) {

            const rowDay = Number(row.dataset.day);

            row.classList.toggle(
                "is-today",
                rowDay === day
            );

        });

    }


    /* =====================================
       ОПРЕДЕЛЕНИЕ СТАТУСА РЕСТОРАНА
    ====================================== */

    function getRestaurantStatus(time) {

        const day = time.day;

        const currentMinutes =
            time.hours * 60 + time.minutes;

        const previousDay = (day + 6) % 7;

        const todaySchedule = schedule[day];

        const previousSchedule = schedule[previousDay];


        /* Работа после полуночи */

        if (
            previousSchedule.close > 24 &&
            currentMinutes <
            (previousSchedule.close - 24) * 60
        ) {

            return {

                isOpen: true,

                title: "Мы открыты!",

                description:
                    "Сегодня ресторан закроется в " +
                    formatHour(previousSchedule.close) +
                    "."

            };

        }


        /* Обычное время работы */

        if (
            currentMinutes >= todaySchedule.open * 60 &&
            currentMinutes < todaySchedule.close * 60
        ) {

            const closingTime =
                formatHour(todaySchedule.close);

            let description;

            if (todaySchedule.close >= 24) {

                description =
                    "Работаем до " +
                    closingTime +
                    " следующего дня.";

            } else {

                description =
                    "Сегодня работаем до " +
                    closingTime +
                    ".";

            }

            return {

                isOpen: true,

                title: "Мы открыты!",

                description: description

            };

        }


        /* До открытия */

        if (currentMinutes < todaySchedule.open * 60) {

            return {

                isOpen: false,

                title: "Скоро откроемся",

                description:
                    "Ждём вас сегодня с " +
                    formatHour(todaySchedule.open) +
                    "."

            };

        }


        /* После закрытия */

        const tomorrow = (day + 1) % 7;

        return {

            isOpen: false,

            title: "До новых встреч!",

            description:
                "Откроемся завтра в " +
                formatHour(schedule[tomorrow].open) +
                "."

        };

    }


    /* =====================================
       ОБНОВЛЕНИЕ ЧАСОВ И СТАТУСА
    ====================================== */

    function updateClock() {

        const now = new Date();

        const time = getRestaurantTime(now);

        const status = getRestaurantStatus(time);


        setText(clockHours, pad(time.hours));

        setText(clockMinutes, pad(time.minutes));

        setText(clockSeconds, pad(time.seconds));

        setText(currentDate, dateFormatter.format(now));


        setText(
            statusText,
            status.isOpen ? "Открыто" : "Закрыто"
        );

        setText(statusTitle, status.title);

        setText(statusDescription, status.description);


        statusBadge.classList.toggle(
            "is-open",
            status.isOpen
        );

        statusBadge.classList.toggle(
            "is-closed",
            !status.isOpen
        );


        highlightToday(time.day);

    }


    /* Запуск часов */

    updateClock();

    setInterval(updateClock, 1000);


    /* =====================================
       АНИМАЦИЯ ПОЯВЛЕНИЯ ЭЛЕМЕНТОВ
    ====================================== */

    const revealElements =
        document.querySelectorAll(".hours-reveal");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        "IntersectionObserver" in window &&
        !reducedMotion
    ) {

        document.body.classList.add(
            "hours-animation-ready"
        );

        const revealObserver = new IntersectionObserver(

            function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "is-visible"
                        );

                        revealObserver.unobserve(
                            entry.target
                        );

                    }

                });

            },

            {
                threshold: 0.1
            }

        );


        revealElements.forEach(function (element, index) {

            element.style.transitionDelay =
                (index % 3) * 100 + "ms";

            revealObserver.observe(element);

        });

    }

});