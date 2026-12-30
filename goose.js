document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       НАСТРОЙКИ ГУСЯ
    ====================================== */

    const CONFIG = {

        idleImage: "image/гусь.png",

        walkImage: "image/Белый гусь шагает на месте.gif",

        sizeMultiplier: 0.5,

        speed: 65,

        restMin: 500,

        restMax: 1500,

        fadeDuration: 800,

        spawnDelay: 1000,

        screenPadding: 15

    };


    const header = document.querySelector(".header");

    const logoLink = document.querySelector(".header .brand");

    const logoImage = document.querySelector(".header .brand__logo");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* =====================================
       СОЗДАНИЕ ГУСЯ
    ====================================== */

    const goose = document.createElement("button");

    goose.className = "secret-goose";

    goose.id = "secretGoose";

    goose.type = "button";

    goose.setAttribute(
        "aria-label",
        "Поймать гуся"
    );

    goose.hidden = true;


    /* СТАТИЧНАЯ КАРТИНКА */

    const idleImage = document.createElement("img");

    idleImage.className = "secret-goose__idle";

    idleImage.src = CONFIG.idleImage;

    idleImage.alt = "";

    idleImage.draggable = false;


    /* АНИМАЦИЯ ХОДЬБЫ */

    const walkImage = document.createElement("img");

    walkImage.className = "secret-goose__walk";

    walkImage.src = CONFIG.walkImage;

    walkImage.alt = "";

    walkImage.draggable = false;


    /* ДОБАВЛЯЕМ ГУСЯ НА СТРАНИЦУ */

    goose.appendChild(idleImage);

    goose.appendChild(walkImage);

    document.body.appendChild(goose);


    /* =====================================
       СОСТОЯНИЕ ГУСЯ
    ====================================== */

    let active = false;

    let disappearing = false;

    let timer = null;

    let movement = null;

    let x = 0;

    let y = 0;

    let gooseSize = 40;


    /* =====================================
       СЛУЧАЙНОЕ ЧИСЛО
    ====================================== */

    function random(min, max) {

        return min + Math.random() * (max - min);

    }


    /* =====================================
       ОПРЕДЕЛЕНИЕ РАЗМЕРА
    ====================================== */

    function updateGooseSize() {

        const logoWidth = logoImage
            ? logoImage.getBoundingClientRect().width
            : 80;

        gooseSize =
            (logoWidth || 80) * CONFIG.sizeMultiplier;

        goose.style.setProperty(
            "--goose-size",
            gooseSize + "px"
        );

    }


    /* =====================================
       ГРАНИЦЫ ЭКРАНА
    ====================================== */

    function getBounds() {

        const padding = CONFIG.screenPadding;

        const headerBottom = header
            ? header.getBoundingClientRect().bottom
            : 0;

        const minX = padding;

        const minY =
            Math.max(0, headerBottom) + padding;

        const maxX = Math.max(

            minX,

            window.innerWidth -
            gooseSize -
            padding

        );

        const maxY = Math.max(

            minY,

            window.innerHeight -
            gooseSize -
            padding

        );

        return {

            minX,
            maxX,
            minY,
            maxY

        };

    }


    /* =====================================
       ПОЗИЦИЯ ГУСЯ
    ====================================== */

    function setPosition(newX, newY) {

        x = newX;

        y = newY;

        goose.style.transform =
            `translate(${x}px, ${y}px)`;

    }


    /* =====================================
       ОСТАНОВКА ПЕРЕМЕЩЕНИЯ
    ====================================== */

    function stopMovement() {

        if (!movement) return;

        const rect = goose.getBoundingClientRect();

        movement.cancel();

        movement = null;

        setPosition(
            rect.left,
            rect.top
        );

    }


    /* =====================================
       ГУСЬ ОТДЫХАЕТ
    ====================================== */

    function rest() {

        if (!active) return;

        goose.classList.remove("is-walking");

        clearTimeout(timer);

        if (!reducedMotion) {

            timer = setTimeout(

                walk,

                random(
                    CONFIG.restMin,
                    CONFIG.restMax
                )

            );

        }

    }


    /* =====================================
       ГУСЬ ГУЛЯЕТ
    ====================================== */

    function walk() {

        if (!active || reducedMotion) return;

        const bounds = getBounds();


        /* СЛУЧАЙНАЯ ТОЧКА НАЗНАЧЕНИЯ */

        const targetX = random(
            bounds.minX,
            bounds.maxX
        );

        const targetY = random(
            bounds.minY,
            bounds.maxY
        );


        /* НАПРАВЛЕНИЕ ДВИЖЕНИЯ */

        goose.classList.toggle(
            "is-left",
            targetX < x
        );


        /* РАССТОЯНИЕ ДО ТОЧКИ */

        const distance = Math.hypot(
            targetX - x,
            targetY - y
        );


        /* ПРОДОЛЖИТЕЛЬНОСТЬ ХОДЬБЫ */

        const duration = Math.max(

            500,

            distance / CONFIG.speed * 1000

        );


        /* ВКЛЮЧАЕМ GIF */

        goose.classList.add("is-walking");


        /* ПЛАВНОЕ ПЕРЕМЕЩЕНИЕ */

        movement = goose.animate(

            [

                {
                    transform:
                        `translate(${x}px, ${y}px)`
                },

                {
                    transform:
                        `translate(${targetX}px, ${targetY}px)`
                }

            ],

            {

                duration: duration,

                easing: "linear",

                fill: "forwards"

            }

        );


        /* ГУСЬ ДОШЁЛ ДО ЦЕЛИ */

        movement.onfinish = function () {

            if (!active) return;

            setPosition(targetX, targetY);

            movement.cancel();

            movement = null;

            rest();

        };

    }


    /* =====================================
       ПОЯВЛЕНИЕ ГУСЯ
    ====================================== */

    function spawnGoose() {

        if (active || disappearing) return;

        active = true;

        updateGooseSize();

        const bounds = getBounds();


        /* ПОЯВЛЕНИЕ ПОД ЛОГОТИПОМ */

        // Start just under the header logo so the goose is easy to spot.
        const logoRect = logoImage
            ? logoImage.getBoundingClientRect()
            : null;

        const startX = logoRect
            ? Math.max(bounds.minX, Math.min(
                logoRect.left + (logoRect.width - gooseSize) / 2,
                bounds.maxX
            ))
            : random(bounds.minX, bounds.maxX);

        const startY = Math.min(bounds.minY + 12, bounds.maxY);

        setPosition(startX, startY);


        goose.hidden = false;

        goose.classList.remove(
            "is-disappearing",
            "is-walking"
        );


        /* ПЛАВНОЕ ПОЯВЛЕНИЕ */

        requestAnimationFrame(function () {

            requestAnimationFrame(function () {

                if (active) {

                    goose.classList.add("is-visible");

                }

            });

        });


        rest();

    }


    /* =====================================
       ПОЛЬЗОВАТЕЛЬ ПОЙМАЛ ГУСЯ
    ====================================== */

    function hideGoose() {

        if (!active || disappearing) return;

        active = false;

        disappearing = true;

        clearTimeout(timer);

        stopMovement();

        goose.classList.remove("is-walking");

        goose.classList.add("is-disappearing");


        /* ДОЖИДАЕМСЯ ОКОНЧАНИЯ АНИМАЦИИ */

        timer = setTimeout(function () {

            goose.hidden = true;

            goose.classList.remove(
                "is-visible",
                "is-disappearing"
            );

            disappearing = false;

        }, reducedMotion ? 0 : CONFIG.fadeDuration);

    }


    goose.addEventListener("click", hideGoose);


    function spawnAfterIntro() {

        const intro = document.getElementById("intro");

        if (!intro) {
            spawnGoose();
            return;
        }

        const animations = intro.getAnimations();

        Promise.allSettled(
            animations.map(animation => animation.finished)
        ).then(function () {

            spawnGoose();

        });

    }

    /* =====================================
       ПЕРЕХОД С ДРУГОЙ СТРАНИЦЫ ЧЕРЕЗ ЛОГО
    ====================================== */

    if (window.location.hash === "#goose") {

        try {

            history.replaceState(

                history.state,

                "",

                window.location.href.split("#")[0]

            );

        } catch (error) {

            console.warn("Не удалось очистить адрес страницы");

        }

        spawnAfterIntro();

    }


    /* =====================================
       НАЖАТИЕ НА ЛОГО НА ГЛАВНОЙ
    ====================================== */

    window.addEventListener("click", function (event) {

        const clickedLogo = event.target.closest(".header .brand");

        if (!clickedLogo) return;

        if (
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) return;

        event.preventDefault();

        spawnGoose();

    }, true);


    /* =====================================
       АДАПТАЦИЯ К РАЗМЕРУ ЭКРАНА
    ====================================== */

    window.addEventListener("resize", function () {

        if (!active) return;

        clearTimeout(timer);

        stopMovement();

        updateGooseSize();

        const bounds = getBounds();

        setPosition(

            Math.max(
                bounds.minX,
                Math.min(x, bounds.maxX)
            ),

            Math.max(
                bounds.minY,
                Math.min(y, bounds.maxY)
            )

        );

        rest();

    });

});