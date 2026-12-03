document.addEventListener("DOMContentLoaded", () => {
  const burgerBtn = document.getElementById("burgerBtn");
  const navMenu = document.getElementById("navMenu");
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  const heroConfigBtn = document.getElementById("heroConfigBtn");
  const aboutConsultBtn = document.getElementById("aboutConsultBtn");
  const userName = document.getElementById("userName");
  const userPhone = document.getElementById("userPhone");
  const userComment = document.getElementById("userComment");

  // Мобильное меню
  burgerBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      burgerBtn.setAttribute("aria-expanded", "false");
    });
  });

  // Кнопки плавного перехода к форме подбора / консультации
  const scrollToForm = (presetText) => {
    document.getElementById("contacts").scrollIntoView({ behavior: "smooth" });
    if (presetText && !userComment.value.trim()) {
      userComment.value = presetText;
    }
    setTimeout(() => userName.focus(), 450);
  };

  heroConfigBtn.addEventListener("click", () => {
    scrollToForm("Нужна помощь в подборе конфигурации ПК. Бюджет и задачи: ");
  });

  aboutConsultBtn.addEventListener("click", () => {
    scrollToForm("Вопрос специалисту: ");
  });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Toast уведомления
  const toastContainer = document.getElementById("toastContainer");
  const showToast = (message, withCartAction = false) => {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span>${message}</span>`;
    if (withCartAction) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast__btn";
      btn.textContent = "Открыть корзину";
      btn.addEventListener("click", () => {
        openCart();
        toast.remove();
      });
      toast.appendChild(btn);
    }
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  };

  // Фильтрация, поиск и сортировка каталога
  const catalogGrid = document.getElementById("catalogGrid");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const catalogEmpty = document.getElementById("catalogEmpty");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  const initialCards = Array.from(catalogGrid.querySelectorAll(".product-card"));
  let currentCategory = "all";

  const applyCatalogFilters = () => {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    initialCards.forEach((card) => {
      const cat = card.dataset.category;
      const text = (card.dataset.name + " " + card.querySelector(".product-card__specs").textContent).toLowerCase();
      const matchCat = currentCategory === "all" || cat === currentCategory;
      const matchSearch = !query || text.includes(query);

      if (matchCat && matchSearch) {
        card.classList.remove("hidden");
        visibleCount += 1;
      } else {
        card.classList.add("hidden");
      }
    });

    catalogEmpty.hidden = visibleCount > 0;
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.category;
      applyCatalogFilters();
    });
  });

  searchInput.addEventListener("input", applyCatalogFilters);

  sortSelect.addEventListener("change", () => {
    const mode = sortSelect.value;
    const sorted = [...initialCards];
    if (mode === "price-asc") {
      sorted.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    } else if (mode === "price-desc") {
      sorted.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
    }
    sorted.forEach((card) => catalogGrid.appendChild(card));
  });

  resetFiltersBtn.addEventListener("click", () => {
    currentCategory = "all";
    searchInput.value = "";
    sortSelect.value = "default";
    filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.category === "all"));
    initialCards.forEach((card) => catalogGrid.appendChild(card));
    applyCatalogFilters();
  });

  // Корзина (localStorage + оформление заказа)
  const CART_KEY = "technosfera_cart";
  let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

  const cartOverlay = document.getElementById("cartOverlay");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const cartItemsEl = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");
  const cartCountEl = document.getElementById("cartCount");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutForm = document.getElementById("checkoutForm");
  const checkoutName = document.getElementById("checkoutName");
  const checkoutPhone = document.getElementById("checkoutPhone");
  const checkoutError = document.getElementById("checkoutError");
  const cartStatusEl = document.getElementById("cartStatus");

  const formatPrice = (num) => num.toLocaleString("ru-RU") + " ₽";

  const openCart = () => {
    cartOverlay.classList.add("open");
    cartOverlay.setAttribute("aria-hidden", "false");
  };

  const closeCart = () => {
    cartOverlay.classList.remove("open");
    cartOverlay.setAttribute("aria-hidden", "true");
  };

  const addToCart = (id, name, price) => {
    const existing = cart.find((i) => i.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, price, qty: 1 });
    }
    cartStatusEl.textContent = "";
    saveAndRenderCart();
    showToast(`«${name}» добавлен в корзину`, true);
  };

  const saveAndRenderCart = () => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = String(totalCount);
    cartTotalEl.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p style="color:#64748B;">Корзина пока пуста. Добавьте товары из каталога или акций.</p>';
      checkoutForm.hidden = true;
      checkoutBtn.hidden = false;
      return;
    }

    cartItemsEl.innerHTML = "";
    cart.forEach((item, index) => {
      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <div>
          <div class="cart-item__title">${item.name}</div>
          <div class="cart-item__price">${formatPrice(item.price)} × ${item.qty}</div>
        </div>
        <div class="cart-item__controls">
          <button type="button" class="qty-btn" data-action="dec" data-idx="${index}" aria-label="Уменьшить">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-action="inc" data-idx="${index}" aria-label="Увеличить">+</button>
          <button type="button" class="qty-btn" data-action="del" data-idx="${index}" aria-label="Удалить">×</button>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });
  };

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const source = btn.closest(".product-card") || btn;
      addToCart(source.dataset.id, source.dataset.name, Number(source.dataset.price));
      const originalText = btn.textContent;
      btn.textContent = "Добавлено ✓";
      setTimeout(() => {
        btn.textContent = originalText;
      }, 900);
    });
  });

  cartItemsEl.addEventListener("click", (e) => {
    const target = e.target.closest(".qty-btn");
    if (!target) return;
    const idx = Number(target.dataset.idx);
    const action = target.dataset.action;

    if (action === "inc") {
      cart[idx].qty += 1;
    } else if (action === "dec") {
      cart[idx].qty -= 1;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    } else if (action === "del") {
      cart.splice(idx, 1);
    }
    saveAndRenderCart();
  });

  clearCartBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    cart = [];
    cartStatusEl.textContent = "";
    saveAndRenderCart();
    showToast("Корзина очищена");
  });

  openCartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", (e) => {
    if (e.target === cartOverlay) closeCart();
  });

  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      cartStatusEl.textContent = "Сначала добавьте хотя бы один товар.";
      return;
    }
    checkoutForm.hidden = false;
    checkoutBtn.hidden = true;
    checkoutError.textContent = "";
    checkoutName.focus();
  });

  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    checkoutError.textContent = "";
    checkoutName.classList.remove("error");
    checkoutPhone.classList.remove("error");

    const nameOk = checkoutName.value.trim().length >= 2;
    const phoneOk = checkoutPhone.value.replace(/\D/g, "").length >= 10;

    if (!nameOk) checkoutName.classList.add("error");
    if (!phoneOk) checkoutPhone.classList.add("error");

    if (!nameOk || !phoneOk) {
      checkoutError.textContent = "Укажите имя и корректный номер телефона.";
      return;
    }

    const orderNum = Math.floor(1000 + Math.random() * 9000);
    cart = [];
    checkoutForm.reset();
    saveAndRenderCart();
    cartStatusEl.textContent = `Заказ #TS-${orderNum} успешно оформлен! Менеджер свяжется с вами в течение 15 минут.`;
    showToast(`Заказ #TS-${orderNum} принят в работу`);
  });

  // Модальное окно быстрого просмотра товара
  const productModal = document.getElementById("productModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalImg = document.getElementById("modalImg");
  const modalSku = document.getElementById("modalSku");
  const modalTitle = document.getElementById("modalTitle");
  const modalSpecs = document.getElementById("modalSpecs");
  const modalPrice = document.getElementById("modalPrice");
  const modalAddBtn = document.getElementById("modalAddBtn");
  let activeModalItem = null;

  const openProductModal = (card) => {
    activeModalItem = {
      id: card.dataset.id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
    };
    modalImg.src = card.dataset.img;
    modalImg.alt = card.dataset.name;
    modalSku.textContent = `Артикул: ${card.dataset.sku} • В наличии`;
    modalTitle.textContent = card.dataset.name;
    modalPrice.textContent = formatPrice(activeModalItem.price);

    modalSpecs.innerHTML = "";
    card.dataset.fullspecs.split("|").forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      modalSpecs.appendChild(li);
    });

    productModal.classList.add("open");
    productModal.setAttribute("aria-hidden", "false");
  };

  const closeProductModal = () => {
    productModal.classList.remove("open");
    productModal.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll(".js-quick-view").forEach((el) => {
    el.addEventListener("click", () => openProductModal(el.closest(".product-card")));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProductModal(el.closest(".product-card"));
      }
    });
  });

  modalAddBtn.addEventListener("click", () => {
    if (!activeModalItem) return;
    addToCart(activeModalItem.id, activeModalItem.name, activeModalItem.price);
    closeProductModal();
  });

  closeModalBtn.addEventListener("click", closeProductModal);
  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProductModal();
      closeCart();
    }
  });

  // Валидация формы обратной связи
  const contactForm = document.getElementById("contactForm");
  const nameError = document.getElementById("nameError");
  const phoneError = document.getElementById("phoneError");
  const formSuccess = document.getElementById("formSuccess");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    nameError.textContent = "";
    phoneError.textContent = "";
    formSuccess.textContent = "";
    userName.classList.remove("error");
    userPhone.classList.remove("error");

    if (userName.value.trim().length < 2) {
      nameError.textContent = "Введите имя (не менее 2 символов).";
      userName.classList.add("error");
      valid = false;
    }

    if (userPhone.value.replace(/\D/g, "").length < 10) {
      phoneError.textContent = "Введите корректный номер телефона (минимум 10 цифр).";
      userPhone.classList.add("error");
      valid = false;
    }

    if (valid) {
      formSuccess.textContent = "Спасибо! Заявка отправлена, специалист свяжется с вами в ближайшее время.";
      showToast("Заявка на консультацию отправлена");
      contactForm.reset();
    }
  });

  saveAndRenderCart();
});
