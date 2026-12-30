document.addEventListener("DOMContentLoaded", function () {

    const get = id => document.getElementById(id);

    const dishes = JSON.parse(get("deliveryData").textContent);
    const labels = JSON.parse(get("deliveryLabels").textContent);

    const settings = {
        minimumOrder: 1000,
        freeDeliveryFrom: 2000,
        deliveryPrice: 250,
        maximumQuantity: 99
    };

    const grid = get("deliveryGrid");
    const template = get("dishTemplate");
    const cartItems = get("cartItems");
    const search = get("deliverySearch");
    const sort = get("deliverySort");
    const checkoutButton = get("checkoutButton");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let cart = {};
    let currentCategory = "all";
    let deliveryMethod = "delivery";
    let currentDish = null;
    let cartIsVisible = false;

    // Форматирование цены

    function money(value) {
        return Number(value).toLocaleString("ru-RU") + " ₽";
    }

    // Сохранение корзины

    function saveCart() {
        try {
            localStorage.setItem(
                "mostDeliveryCart",
                JSON.stringify({
                    cart: cart,
                    method: deliveryMethod
                })
            );
        } catch (_) { }
    }

    // Восстановление корзины

    function restoreCart() {
        try {
            const saved = JSON.parse(
                localStorage.getItem("mostDeliveryCart")
            );

            if (!saved) return;

            dishes.forEach(function (dish) {

                const quantity = Number(saved.cart?.[dish.id]);

                if (Number.isInteger(quantity) && quantity > 0) {
                    cart[dish.id] = Math.min(
                        quantity,
                        settings.maximumQuantity
                    );
                }

            });

            if (saved.method === "pickup") {
                deliveryMethod = "pickup";
            }

        } catch (_) {
            cart = {};
        }
    }

    // Расчёт стоимости заказа

    function getTotals() {

        let subtotal = 0;
        let quantity = 0;

        dishes.forEach(function (dish) {
            const count = cart[dish.id] || 0;

            subtotal += dish.price * count;
            quantity += count;
        });

        const delivery =
            deliveryMethod === "delivery" &&
                subtotal > 0 &&
                subtotal < settings.freeDeliveryFrom
                ? settings.deliveryPrice
                : 0;

        return {
            subtotal: subtotal,
            quantity: quantity,
            delivery: delivery,
            total: subtotal + delivery
        };
    }

    // Изменение количества блюд

    function changeQuantity(id, amount) {

        const dish = dishes.find(item => item.id === id);

        if (!dish) return;

        const oldQuantity = cart[id] || 0;

        const newQuantity = Math.max(
            0,
            Math.min(
                settings.maximumQuantity,
                oldQuantity + amount
            )
        );

        if (newQuantity === 0) {
            delete cart[id];
        } else {
            cart[id] = newQuantity;
        }

        updateInterface();
    }

    // Поиск, фильтрация и сортировка

    function getVisibleDishes() {

        const query = search.value.trim().toLowerCase();

        let visible = dishes.filter(function (dish) {

            const matchesCategory =
                currentCategory === "all" ||
                dish.category === currentCategory;

            const matchesSearch =
                dish.name.toLowerCase().includes(query) ||
                dish.description.toLowerCase().includes(query) ||
                dish.composition.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;

        });

        if (sort.value === "cheap") {
            visible.sort((a, b) => a.price - b.price);
        }

        if (sort.value === "expensive") {
            visible.sort((a, b) => b.price - a.price);
        }

        return visible;
    }

    // Создание карточек каталога

    function renderCatalog() {

        grid.replaceChildren();

        const visibleDishes = getVisibleDishes();

        get("deliveryResults").textContent = visibleDishes.length;

        if (!visibleDishes.length) {

            const empty = document.createElement("p");

            empty.className = "delivery-empty";
            empty.textContent = labels.notFound;

            grid.appendChild(empty);

            return;
        }

        visibleDishes.forEach(function (dish, index) {

            const fragment = template.content.cloneNode(true);

            const card = fragment.querySelector(".delivery-dish");

            card.dataset.id = dish.id;

            card.style.animationDelay =
                `${Math.min(index, 6) * 45}ms`;

            const image = card.querySelector("img");

            image.src = dish.image;
            image.alt = dish.name;

            card.querySelector(".delivery-dish-name")
                .textContent = dish.name;

            card.querySelector(".delivery-dish-weight")
                .textContent = dish.weight;

            card.querySelector(".delivery-dish-description")
                .textContent = dish.description;

            card.querySelector(".delivery-dish-price")
                .textContent = money(dish.price);

            grid.appendChild(fragment);

        });

        updateCatalogQuantities();
    }

    // Обновление количества на карточках

    function updateCatalogQuantities() {

        grid.querySelectorAll(".delivery-dish")
            .forEach(function (card) {

                const id = Number(card.dataset.id);
                const quantity = cart[id] || 0;

                card.querySelector(".dish-quantity")
                    .textContent = quantity;

                card.querySelector('[data-action="minus"]')
                    .disabled = quantity === 0;

                card.querySelector('[data-action="plus"]')
                    .disabled = quantity >= settings.maximumQuantity;
            });
    }

    // Обработчики кнопок карточек

    grid.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const card = button.closest(".delivery-dish");

        if (!card) return;

        const id = Number(card.dataset.id);
        const action = button.dataset.action;

        if (action === "plus") {
            changeQuantity(id, 1);
        }

        if (action === "minus") {
            changeQuantity(id, -1);
        }

        if (action === "details") {
            openDishDetails(id);
        }

    });

    // Переключение категорий

    const categoryButtons = document.querySelectorAll(
        ".category-button"
    );

    categoryButtons.forEach(function (button) {

        button.setAttribute(
            "aria-pressed",
            String(button.dataset.category === currentCategory)
        );

        button.addEventListener("click", function () {

            currentCategory = button.dataset.category;

            categoryButtons.forEach(function (item) {

                const active =
                    item.dataset.category === currentCategory;

                item.classList.toggle("active", active);

                item.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            });

            renderCatalog();

        });

    });

    search.addEventListener("input", renderCatalog);
    sort.addEventListener("change", renderCatalog);

    // Создание кнопок корзины

    function createCartButton(text, action, id, label) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = text;
        button.dataset.action = action;
        button.dataset.id = id;

        button.setAttribute("aria-label", label);

        return button;
    }

    // Отображение корзины

    function renderCart() {

        const focusedButton = document.activeElement;
        const restoreFocus = cartItems.contains(focusedButton);

        const focusId = restoreFocus
            ? focusedButton.dataset.id
            : null;

        const focusAction = restoreFocus
            ? focusedButton.dataset.action
            : null;

        cartItems.replaceChildren();

        const totals = getTotals();

        if (totals.quantity === 0) {

            const empty = document.createElement("p");

            empty.className = "cart-empty";
            empty.textContent = labels.empty;

            cartItems.appendChild(empty);
        }

        dishes.forEach(function (dish) {

            const quantity = cart[dish.id] || 0;

            if (!quantity) return;

            const item = document.createElement("div");
            item.className = "cart-item";

            const image = document.createElement("img");
            image.src = dish.image;
            image.alt = dish.name;

            const info = document.createElement("div");
            info.className = "cart-item-info";

            const name = document.createElement("strong");
            name.className = "cart-item-name";
            name.textContent = dish.name;

            const price = document.createElement("span");
            price.className = "cart-item-price";
            price.textContent = money(dish.price * quantity);

            const controls = document.createElement("div");
            controls.className = "cart-item-controls";

            const stepper = document.createElement("div");
            stepper.className = "quantity-control";

            const minus = createCartButton(
                "−",
                "minus",
                dish.id,
                labels.minus
            );

            const count = document.createElement("span");
            count.className = "dish-quantity";
            count.textContent = quantity;

            const plus = createCartButton(
                "+",
                "plus",
                dish.id,
                labels.plus
            );

            plus.disabled =
                quantity >= settings.maximumQuantity;

            const remove = createCartButton(
                "×",
                "remove",
                dish.id,
                labels.remove
            );

            remove.className = "cart-remove";

            stepper.append(minus, count, plus);

            controls.append(stepper, remove);

            info.append(name, price, controls);

            item.append(image, info);

            cartItems.appendChild(item);

        });

        if (restoreFocus && focusId && focusAction) {

            const replacement = cartItems.querySelector(
                `[data-id="${focusId}"]` +
                `[data-action="${focusAction}"]`
            );

            if (replacement && !replacement.disabled) {
                replacement.focus({
                    preventScroll: true
                });
            }

        }

        get("cartCounter").textContent = totals.quantity;

        get("cartSubtotal").textContent = money(totals.subtotal);

        get("cartDelivery").textContent = money(totals.delivery);

        get("cartTotal").textContent = money(totals.total);

        get("mobileCartTotal").textContent = money(totals.total);

        get("cartClear").hidden = totals.quantity === 0;

        updateDeliveryProgress(totals);

        updateCheckoutAvailability(totals);

        updateMobileCart();

    }

    // Обработчики кнопок корзины

    cartItems.addEventListener("click", function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);
        const action = button.dataset.action;

        if (action === "plus") {
            changeQuantity(id, 1);
        }

        if (action === "minus") {
            changeQuantity(id, -1);
        }

        if (action === "remove") {

            delete cart[id];

            updateInterface();
        }

    });

    get("cartClear").addEventListener("click", function () {

        cart = {};

        updateInterface();

    });

    // Прогресс бесплатной доставки

    function updateDeliveryProgress(totals) {

        const progress = get("cartProgress");
        const progressText = get("cartProgressText");
        const line = get("cartProgressLine");

        if (deliveryMethod === "pickup") {

            progress.hidden = true;

            return;
        }

        progress.hidden = false;

        const remaining = Math.max(
            0,
            settings.freeDeliveryFrom - totals.subtotal
        );

        const percent = Math.min(
            100,
            totals.subtotal / settings.freeDeliveryFrom * 100
        );

        line.style.width = `${percent}%`;

        if (remaining === 0) {

            progressText.textContent = labels.free;

        } else {

            progressText.textContent =
                labels.remaining + " " + money(remaining);

        }
    }

    // Проверка минимальной суммы заказа

    function updateCheckoutAvailability(totals) {

        const belowMinimum =
            deliveryMethod === "delivery" &&
            totals.subtotal < settings.minimumOrder;

        checkoutButton.disabled =
            totals.quantity === 0 || belowMinimum;

        const hint = get("cartHint");

        if (totals.quantity === 0) {

            hint.textContent = labels.empty;

        } else if (belowMinimum) {

            hint.textContent =
                labels.minimum + " " +
                money(settings.minimumOrder - totals.subtotal);

        } else {

            hint.textContent = "";

        }
    }

    // Доставка или самовывоз

    const methodButtons = document.querySelectorAll(
        ".method-button"
    );

    function updateMethodButtons() {

        methodButtons.forEach(function (button) {

            const active =
                button.dataset.method === deliveryMethod;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    methodButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            deliveryMethod = button.dataset.method;

            updateMethodButtons();

            updateInterface();

        });

    });

    function updateInterface() {

        updateCatalogQuantities();

        renderCart();

        saveCart();

    }

    // Открытие модального окна

    function openModal(modal) {

        if (modal.open) return;

        modal.classList.remove("is-closing");

        modal.showModal();

        document.body.classList.add("delivery-modal-open");

    }

    // Закрытие модального окна

    function closeModal(modal) {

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

    document.querySelectorAll(".delivery-modal")
        .forEach(function (modal) {

            modal.querySelector("[data-close]")
                .addEventListener("click", function () {

                    closeModal(modal);

                });

            modal.addEventListener("cancel", function (event) {

                event.preventDefault();

                closeModal(modal);

            });

            modal.addEventListener("close", function () {

                if (!document.querySelector(".delivery-modal[open]")) {

                    document.body.classList.remove(
                        "delivery-modal-open"
                    );

                }

            });

            modal.addEventListener("click", function (event) {

                const rect = modal.getBoundingClientRect();

                const outside =
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom;

                if (event.target === modal && outside) {

                    closeModal(modal);

                }

            });

        });

    // Подробная информация о блюде

    const dishDetailsModal = get("dishDetailsModal");
    const detailsAdd = get("detailsAdd");

    const originalAddText = detailsAdd.textContent.trim();

    let detailsTimer;

    function openDishDetails(id) {

        currentDish = dishes.find(dish => dish.id === id);

        if (!currentDish) return;

        clearTimeout(detailsTimer);

        detailsAdd.textContent = originalAddText;
        detailsAdd.disabled = false;

        get("detailsImage").src = currentDish.image;
        get("detailsImage").alt = currentDish.name;

        get("detailsName").textContent = currentDish.name;

        get("detailsWeight").textContent = currentDish.weight;

        get("detailsDescription").textContent =
            currentDish.description;

        get("detailsComposition").textContent =
            currentDish.composition;

        get("detailsPrice").textContent =
            money(currentDish.price);

        openModal(dishDetailsModal);

    }

    detailsAdd.addEventListener("click", function () {

        if (!currentDish) return;

        if (
            (cart[currentDish.id] || 0) >=
            settings.maximumQuantity
        ) return;

        changeQuantity(currentDish.id, 1);

        detailsAdd.textContent = labels.added;
        detailsAdd.disabled = true;

        clearTimeout(detailsTimer);

        detailsTimer = setTimeout(function () {

            detailsAdd.textContent = originalAddText;
            detailsAdd.disabled = false;

        }, 700);

    });

    // Оформление заказа

    const checkoutModal = get("checkoutModal");
    const checkoutForm = get("checkoutForm");
    const addressFields = get("addressFields");
    const address = get("checkoutAddress");
    const schedule = get("checkoutSchedule");
    const dateTimeFields = get("checkoutDateTime");
    const orderDate = get("orderDate");
    const orderTime = get("orderTime");

    function setMinimumDate() {

        const today = new Date();

        const year = today.getFullYear();

        const month = String(
            today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            today.getDate()
        ).padStart(2, "0");

        orderDate.min = `${year}-${month}-${day}`;

    }

    function updateSchedule() {

        const later = schedule.value === "later";

        dateTimeFields.hidden = !later;

        orderDate.required = later;
        orderTime.required = later;

        orderDate.disabled = !later;
        orderTime.disabled = !later;

        orderTime.setCustomValidity("");

        setMinimumDate();

    }

    schedule.addEventListener("change", updateSchedule);

    checkoutButton.addEventListener("click", function () {

        if (checkoutButton.disabled) return;

        const totals = getTotals();

        const isDelivery = deliveryMethod === "delivery";

        get("checkoutMethod").textContent = isDelivery
            ? labels.delivery
            : labels.pickup;

        addressFields.hidden = !isDelivery;

        addressFields.querySelectorAll("input")
            .forEach(function (input) {

                input.disabled = !isDelivery;

            });

        address.required = isDelivery;

        get("checkoutTotal").textContent = money(totals.total);

        get("checkoutStatus").textContent = "";

        updateSchedule();

        openModal(checkoutModal);

    });

    // Проверка заполнения формы

    const phone = checkoutForm.elements.phone;

    phone.addEventListener("input", function () {

        phone.setCustomValidity("");

    });

    [orderDate, orderTime].forEach(function (input) {

        input.addEventListener("input", function () {

            orderTime.setCustomValidity("");

        });

    });

    checkoutForm.addEventListener("input", function () {

        get("checkoutStatus").textContent = "";

    });

    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const digits = phone.value.replace(/\D/g, "");

        if (digits.length < 7 || digits.length > 15) {

            phone.setCustomValidity(labels.invalidPhone);

            phone.reportValidity();

            return;
        }

        if (schedule.value === "later") {

            const selectedDate = new Date(
                `${orderDate.value}T${orderTime.value}`
            );

            if (
                Number.isNaN(selectedDate.getTime()) ||
                selectedDate <= new Date()
            ) {

                orderTime.setCustomValidity(labels.invalidTime);

                orderTime.reportValidity();

                return;
            }

        }

        get("checkoutStatus").textContent = labels.success;

        checkoutForm.reset();

        updateSchedule();

    });

    // Мобильная кнопка корзины

    const mobileCart = get("mobileCartButton");

    function updateMobileCart() {

        mobileCart.hidden =
            getTotals().quantity === 0 ||
            cartIsVisible;

    }

    mobileCart.addEventListener("click", function () {

        get("deliveryCart").scrollIntoView({

            behavior: reducedMotion.matches
                ? "auto"
                : "smooth",

            block: "start"

        });

    });

    if ("IntersectionObserver" in window) {

        const cartObserver = new IntersectionObserver(

            function (entries) {

                cartIsVisible = entries[0].isIntersecting;

                updateMobileCart();

            },

            {
                threshold: 0.1
            }

        );

        cartObserver.observe(get("deliveryCart"));

    }

    // Мобильное меню

    const menuToggle = get("menuToggle");
    const navigation = get("navigation");

    if (menuToggle && navigation) {

        menuToggle.addEventListener("click", function () {

            const opened = navigation.classList.toggle("is-open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(opened)
            );

        });

        navigation.querySelectorAll("a")
            .forEach(function (link) {

                link.addEventListener("click", function () {

                    navigation.classList.remove("is-open");

                    menuToggle.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                });

            });

    }

    // Запуск страницы

    restoreCart();

    updateMethodButtons();

    renderCatalog();

    renderCart();

});