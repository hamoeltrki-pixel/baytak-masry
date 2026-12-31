/* ==========================================================
   بيتك مصري | Baytak Masry — Main Application JavaScript
   Single consolidated JS file powering:
   - Header, Mobile Menu, Scroll Animations & Toast
   - Menu Fetching, Category Filtering & Most-Popular Cards
   - Shopping Cart Drawer & Checkout -> POST /api/orders
   - Reservation Form Validation -> POST /api/reservations
   - Contact Form Validation -> POST /api/messages
   - Admin Dashboard (Login, KPIs, Orders, Reservations, Messages, CSV)
   ========================================================== */

(function () {
  "use strict";

  const CART_KEY = "baytak_masry_cart_v1";
  const TOKEN_KEY = "baytak_admin_token_v1";
  const API_OVERRIDE_KEY = "baytak_api_base_v1";
  const DEFAULT_DELIVERY_FEE = 25;
  const FREE_DELIVERY_THRESHOLD = 350;

  // Embedded fallback menu so UI still renders cleanly if opened statically without server
  const FALLBACK_MENU = [
    {
      id: "foul-eskandarani",
      name: "فول إسكندراني بالخلطة",
      category: "فطار",
      price: 45,
      description: "فول مدمس على هادي مع زيت زيتون، طحينة، كمون، وطماطم وفلفل متبل، يتقدّم مع عيش بلدي سخن.",
      image: "assets/foul-taameya.jpg",
      popular: false,
      badge: "فطار بيتي",
    },
    {
      id: "taameya-sesame",
      name: "طعمية مصرية بالسمسم",
      category: "فطار",
      price: 40,
      description: "أقراص طعمية خضرا طازة مقرمشة من بره وهشة من جوه بالسمسم والكزبرة، مع سلطة طحينة ومخلل.",
      image: "assets/taameya.jpg",
      popular: false,
      badge: "مقرمشة وطازة",
    },
    {
      id: "feteer-meshaltet",
      name: "فطير مشلتت بالسمن البلدي",
      category: "فطار",
      price: 165,
      description: "فطير مورّق بالسمن البلدي مخبوز في الفرن على أصوله، بيتقدّم مع قشطة، عسل أسود، وعسل أبيض.",
      image: "assets/feteer.jpg",
      popular: false,
      badge: "سمن بلدي",
    },
    {
      id: "shakshuka-baladi",
      name: "شكشوكة بيتي في الطاسة",
      category: "فطار",
      price: 65,
      description: "بيض طازة مستوي في صلصة طماطم متسبّكة بالبصل والفلفل والأعشاب، سخن من الطاسة على سفرتك.",
      image: "assets/shakshuka.jpg",
      popular: false,
      badge: "سخنة ولذيذة",
    },
    {
      id: "koshary-masry",
      name: "كشري مصري على أصوله",
      category: "غدا",
      price: 75,
      description: "طبقات رز وعدس بجبة ومكرونة وحمص مع صلصة طماطم متسبّكة، دقة توم بالخل، وبصل مقرمش دهبي.",
      image: "assets/koshary.jpg",
      popular: true,
      badge: "الأكثر طلباً",
    },
    {
      id: "molokhia-tagine",
      name: "طاجن ملوخية بالطشة",
      category: "غدا",
      price: 120,
      description: "ملوخية خضرا مفرومة ناعم في طاجن فخار بالطشة الذهبية للتوم والكزبرة، بتتقدّم مع رز بالشعرية.",
      image: "assets/molokhia.jpg",
      popular: true,
      badge: "توقيع الشيف",
    },
    {
      id: "mahshi-moshakkal",
      name: "صينية محشي مشكّل",
      category: "غدا",
      price: 155,
      description: "تشكيلة محشي ورق عنب وكوسة وفلفل بخلطة الرز والخضرة المتبّلة بزيت الزيتون والتوابل البيتي.",
      image: "assets/mahshi.jpg",
      popular: true,
      badge: "الأكثر طلباً",
    },
    {
      id: "fattah-moza",
      name: "فتة لحمة بالخل والتوم",
      category: "غدا",
      price: 265,
      description: "عيش بلدي محمّص ورز أبيض مفلفل وقطع لحمة دايبة، مغطّاة بصلصة الطماطم بالخل والتوم الشهية.",
      image: "assets/fattah.jpg",
      popular: false,
      badge: "أكلة العزومات",
    },
    {
      id: "hawawshi-baladi",
      name: "حواوشي بلدي بالفرن",
      category: "غدا",
      price: 110,
      description: "رغيف بلدي محشي لحمة مفرومة متبّلة بالبهارات المصرية والفلفل، مخبوز لحد ما يقرمش مع طحينة.",
      image: "assets/hawawshi.jpg",
      popular: false,
      badge: "مقرمش",
    },
    {
      id: "farakh-baladi",
      name: "نصف فرخة محمّرة ورز بالشعرية",
      category: "غدا",
      price: 185,
      description: "نصف فرخة بلدي متبّلة ومحمّرة بالسمن البلدي، بتتقدّم مع رز بالشعرية مفلفل وعيش بلدي.",
      image: "assets/roast-chicken.jpg",
      popular: false,
      badge: "وجبة كاملة",
    },
    {
      id: "roz-bel-laban",
      name: "رز بلبن بالقشطة والمكسرات",
      category: "حلويات",
      price: 55,
      description: "رز بلبن كريمي غني مطبوخ على نار هادية بالفانيليا والمستكة، ومتزيّن بالزبيب والقرفة والمكسرات.",
      image: "assets/roz-bel-laban.jpg",
      popular: false,
      badge: "بيتي ١٠٠٪",
    },
    {
      id: "om-ali-tagine",
      name: "طاجن أم علي بالمكسرات",
      category: "حلويات",
      price: 85,
      description: "رقاق هش متشرب حليب سخن وقشطة بلدي ومكسرات محمصة وزبيب، متحمّر في الفرن الفخاري.",
      image: "assets/om-ali.jpg",
      popular: false,
      badge: "يتقدّم سخن",
    },
    {
      id: "basbousa-samn",
      name: "بسبوسة بالسمن البلدي واللوز",
      category: "حلويات",
      price: 70,
      description: "بسبوسة مرملة بالسمن البلدي وشربات خفيف مظبوط، متزيّنة برقائق اللوز المحمّص.",
      image: "assets/basbousa.jpg",
      popular: false,
      badge: "تحلية أصيلة",
    },
    {
      id: "karkadeh-aswani",
      name: "كركديه أسواني مثلج",
      category: "مشروبات",
      price: 35,
      description: "مشروب كركديه طبيعي مركز من زهور أسوان الفاخرة مع لمسة ليمون منعشة وثلج.",
      image: "assets/karkadeh.jpg",
      popular: false,
      badge: "منعش",
    },
    {
      id: "shay-nanaa",
      name: "شاي بالنعناع والليمون",
      category: "مشروبات",
      price: 25,
      description: "كوباية شاي مصري أصيل مظبوطة مع شريحة ليمون طازة أو ورق نعناع أخضر.",
      image: "assets/mint-tea.jpg",
      popular: false,
      badge: "مظبوط",
    },
  ];

  // State
  let menuItems = [...FALLBACK_MENU];
  let orderType = "توصيل";
  let deliveryFee = DEFAULT_DELIVERY_FEE;
  let freeDeliveryThreshold = FREE_DELIVERY_THRESHOLD;

  // ---------- Helpers ----------
  function getApiBase() {
    const saved = (localStorage.getItem(API_OVERRIDE_KEY) || "").trim().replace(/\/+$/, "");
    if (saved) return saved;
    if (window.BAYTAK_API_BASE) return String(window.BAYTAK_API_BASE).replace(/\/+$/, "");
    return ""; // Same origin when served by Express server
  }

  function apiUrl(path) {
    return `${getApiBase()}${path}`;
  }

  async function safeParseJson(res) {
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("application/json")) {
      throw new Error(
        location.hostname.endsWith("github.io") && !getApiBase()
          ? "السيرفر غير مربوط بعد! صفحة GitHub Pages تشغّل التصميم فقط. ارفع السيرفر على Render ثم اضغط «إعدادات السيرفر» وضع الرابط."
          : "السيرفر لم يرجع بيانات صالحة. تأكد من أن السيرفر يعمل بشكل صحيح."
      );
    }
    return res.json();
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isValidEgyptPhone(phone) {
    const digits = String(phone || "").replace(/[\s\-()]/g, "");
    return /^(?:\+?20)?0?1[0125]\d{8}$/.test(digits);
  }

  function formatEgp(num) {
    return `${Number(num || 0).toLocaleString("ar-EG")} ج.م`;
  }

  function formatDateAr(iso) {
    if (!iso) return "-";
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function waLink(phone, text) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (digits.startsWith("0")) digits = "2" + digits;
    else if (digits.length === 10 && digits.startsWith("1")) digits = "20" + digits;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text || "")}`;
  }

  function showToast(msg) {
    let toast = document.getElementById("global-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "global-toast";
      toast.className = "toast glass-strong";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function setFieldError(inputEl, message) {
    const group = inputEl && inputEl.closest(".form-group");
    if (!group) return;
    const err = group.querySelector(".form-error");
    if (message) {
      group.classList.add("invalid");
      if (err) err.textContent = message;
    } else {
      group.classList.remove("invalid");
      if (err) err.textContent = "";
    }
  }

  function showFeedback(el, type, htmlMsg) {
    if (!el) return;
    el.className = `form-feedback show ${type}`;
    el.innerHTML = htmlMsg;
  }

  async function loadMenuFromServer() {
    try {
      const res = await fetch(apiUrl("/api/menu"));
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.items) && data.items.length) {
        menuItems = data.items;
      }
      if (typeof data.deliveryFee === "number") deliveryFee = data.deliveryFee;
      if (typeof data.freeDeliveryThreshold === "number") freeDeliveryThreshold = data.freeDeliveryThreshold;
    } catch {
      // Gracefully keep embedded fallback catalog
    }
  }

  // ---------- Header & Scroll Animations ----------
  function initHeaderAndNav() {
    const header = document.querySelector(".site-header");
    const toggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");

    if (header) {
      const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    if (toggle && mobileNav) {
      toggle.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => mobileNav.classList.remove("open"));
      });
    }
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("revealed"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
    );
    targets.forEach((el) => io.observe(el));
  }

  // ---------- Cart Persistence & Drawer ----------
  function readCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function writeCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
    renderCartDrawer();
  }

  function addToCart(dishId) {
    const dish = menuItems.find((d) => d.id === dishId);
    if (!dish) return;
    const cart = readCart();
    const existing = cart.find((c) => c.id === dishId);
    if (existing) existing.qty += 1;
    else cart.push({ id: dish.id, name: dish.name, price: dish.price, image: dish.image, qty: 1 });
    writeCart(cart);
    showToast(`تمت إضافة "${dish.name}" إلى السلة ✓`);
  }

  function changeQty(dishId, delta) {
    let cart = readCart();
    const item = cart.find((c) => c.id === dishId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((c) => c.id !== dishId);
    writeCart(cart);
  }

  function updateCartCount() {
    const count = readCart().reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
    document.querySelectorAll(".cart-count").forEach((el) => {
      el.textContent = count;
    });
  }

  function injectCartDrawer() {
    if (document.getElementById("cart-drawer") || document.body.dataset.page === "admin") return;

    const backdrop = document.createElement("div");
    backdrop.id = "drawer-backdrop";
    backdrop.className = "drawer-backdrop";

    const drawer = document.createElement("aside");
    drawer.id = "cart-drawer";
    drawer.className = "cart-drawer glass-strong";
    drawer.setAttribute("aria-label", "سلة الطلبات");
    drawer.innerHTML = `
      <div class="drawer-head">
        <h2>سلة طلباتك</h2>
        <button type="button" class="icon-close" id="close-cart-btn" aria-label="إغلاق السلة">×</button>
      </div>
      <div id="cart-items-list" class="cart-items"></div>
      <div class="cart-summary" id="cart-summary">
        <div class="summary-row"><span>المجموع الفرعي</span><strong id="cart-subtotal">٠ ج.م</strong></div>
        <div class="summary-row"><span>رسوم التوصيل</span><strong id="cart-delivery">٠ ج.م</strong></div>
        <div class="summary-row total"><span>الإجمالي</span><strong id="cart-total">٠ ج.م</strong></div>
        <small style="color:var(--ink-soft);font-size:0.78rem;">توصيل مجاني للطلبات فوق ${freeDeliveryThreshold} جنيه</small>
      </div>
      <form id="checkout-form" novalidate style="display:grid;gap:0.85rem;">
        <div class="toggle-pills">
          <button type="button" class="toggle-pill active" data-order-type="توصيل">توصيل للمنزل</button>
          <button type="button" class="toggle-pill" data-order-type="استلام">استلام من المطعم</button>
        </div>
        <div class="form-group">
          <label class="form-label" for="co-name">الاسم بالكامل</label>
          <input class="form-control" id="co-name" type="text" placeholder="مثال: أحمد محمد" required />
          <span class="form-error"></span>
        </div>
        <div class="form-group">
          <label class="form-label" for="co-phone">رقم الموبايل</label>
          <input class="form-control" id="co-phone" type="tel" dir="ltr" style="text-align:right" placeholder="01012345678" required />
          <span class="form-error"></span>
        </div>
        <div class="form-group" id="co-address-group">
          <label class="form-label" for="co-address">عنوان التوصيل</label>
          <input class="form-control" id="co-address" type="text" placeholder="المنطقة، الشارع، رقم العمارة والشقة" />
          <span class="form-error"></span>
        </div>
        <div class="form-group">
          <label class="form-label" for="co-notes">ملاحظات على الطلب (اختياري)</label>
          <textarea class="form-control" id="co-notes" style="min-height:70px" placeholder="بدون شطة، عيش زيادة..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block" id="co-submit-btn">تأكيد وإرسال الطلب</button>
        <div id="co-feedback" class="form-feedback"></div>
      </form>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    document.getElementById("close-cart-btn").addEventListener("click", closeCart);
    backdrop.addEventListener("click", closeCart);

    drawer.querySelectorAll("[data-order-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        orderType = btn.dataset.orderType;
        drawer.querySelectorAll("[data-order-type]").forEach((b) => b.classList.toggle("active", b === btn));
        const addrGroup = document.getElementById("co-address-group");
        if (addrGroup) addrGroup.style.display = orderType === "توصيل" ? "flex" : "none";
        renderCartDrawer();
      });
    });

    drawer.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qty-id]");
      if (!btn) return;
      changeQty(btn.dataset.qtyId, Number(btn.dataset.qtyDelta));
    });

    document.getElementById("checkout-form").addEventListener("submit", handleCheckoutSubmit);
  }

  function openCart() {
    renderCartDrawer();
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (drawer && backdrop) {
      drawer.classList.add("open");
      backdrop.classList.add("open");
    }
  }

  function closeCart() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (drawer && backdrop) {
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
    }
  }

  function renderCartDrawer() {
    const list = document.getElementById("cart-items-list");
    if (!list) return;
    const cart = readCart();

    if (!cart.length) {
      list.innerHTML = `<div class="cart-empty glass-soft">السلة فاضية دلوقتي<br><small>اختار أطباقك المفضلة من المنيو</small></div>`;
    } else {
      list.innerHTML = cart
        .map(
          (item) => `
          <div class="cart-item">
            <img src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy" />
            <div class="cart-item-info">
              <h4>${esc(item.name)}</h4>
              <span>${formatEgp(item.price * item.qty)}</span>
            </div>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-qty-id="${esc(item.id)}" data-qty-delta="1" aria-label="زيادة">+</button>
              <strong style="min-width:20px;text-align:center;">${item.qty}</strong>
              <button type="button" class="qty-btn" data-qty-id="${esc(item.id)}" data-qty-delta="-1" aria-label="تقليل">−</button>
            </div>
          </div>`
        )
        .join("");
    }

    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const fee = cart.length && orderType === "توصيل" && subtotal < freeDeliveryThreshold ? deliveryFee : 0;
    const total = subtotal + fee;

    const subEl = document.getElementById("cart-subtotal");
    const feeEl = document.getElementById("cart-delivery");
    const totEl = document.getElementById("cart-total");
    if (subEl) subEl.textContent = formatEgp(subtotal);
    if (feeEl) feeEl.textContent = fee === 0 && cart.length ? "مجاني" : formatEgp(fee);
    if (totEl) totEl.textContent = formatEgp(total);
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    const cart = readCart();
    const nameEl = document.getElementById("co-name");
    const phoneEl = document.getElementById("co-phone");
    const addrEl = document.getElementById("co-address");
    const notesEl = document.getElementById("co-notes");
    const fb = document.getElementById("co-feedback");
    const btn = document.getElementById("co-submit-btn");

    setFieldError(nameEl, "");
    setFieldError(phoneEl, "");
    setFieldError(addrEl, "");
    fb.className = "form-feedback";

    if (!cart.length) {
      return showFeedback(fb, "error", "السلة فاضية! أضف طبق واحد على الأقل من المنيو.");
    }

    let ok = true;
    if (nameEl.value.trim().length < 2) {
      setFieldError(nameEl, "من فضلك اكتب اسمك بالكامل.");
      ok = false;
    }
    if (!isValidEgyptPhone(phoneEl.value)) {
      setFieldError(phoneEl, "أدخل رقم موبايل مصري صحيح (مثال: 01012345678).");
      ok = false;
    }
    if (orderType === "توصيل" && addrEl.value.trim().length < 5) {
      setFieldError(addrEl, "من فضلك اكتب عنوان التوصيل بالتفصيل.");
      ok = false;
    }
    if (!ok) return;

    btn.disabled = true;
    btn.textContent = "جاري إرسال الطلب...";

    try {
      const res = await fetch(apiUrl("/api/orders"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameEl.value.trim(),
          phone: phoneEl.value.trim(),
          orderType,
          address: addrEl.value.trim(),
          notes: notesEl.value.trim(),
          items: cart.map((i) => ({ id: i.id, qty: i.qty })),
        }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) throw new Error(data.error || "حصل مشكلة في إرسال الطلب.");

      localStorage.removeItem(CART_KEY);
      updateCartCount();
      renderCartDrawer();
      e.target.reset();
      showFeedback(
        fb,
        "success",
        `تم استلام طلبك بنجاح!<br>رقم الطلب: <strong>${esc(data.order.id)}</strong><br>الإجمالي: <strong>${formatEgp(data.order.total)}</strong>`
      );
      showToast("تم إرسال طلبك بنجاح!");
    } catch (err) {
      showFeedback(
        fb,
        "error",
        esc(err.message || "تعذر الاتصال بالسيرفر الآن. تأكد من تشغيل السيرفر.")
      );
    } finally {
      btn.disabled = false;
      btn.textContent = "تأكيد وإرسال الطلب";
    }
  }

  function bindGlobalCartTriggers() {
    document.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-cart]");
      if (openBtn) {
        e.preventDefault();
        openCart();
        return;
      }
      const addBtn = e.target.closest("[data-add-id]");
      if (addBtn) {
        addToCart(addBtn.dataset.addId);
      }
    });
  }

  // ---------- Card Template ----------
  function renderFoodCard(dish) {
    return `
      <article class="food-card glass" data-reveal>
        <div class="food-media">
          <img src="${esc(dish.image)}" alt="${esc(dish.name)}" loading="lazy" />
          ${dish.badge ? `<span class="food-badge">${esc(dish.badge)}</span>` : ""}
        </div>
        <div class="food-body">
          <div class="food-title-row">
            <h3 class="food-title">${esc(dish.name)}</h3>
            <span class="food-price">${formatEgp(dish.price)}</span>
          </div>
          <p class="food-desc">${esc(dish.description)}</p>
          <div class="food-footer">
            <span class="food-cat">${esc(dish.category)}</span>
            <button type="button" class="btn btn-primary btn-sm" data-add-id="${esc(dish.id)}">أضف للسلة</button>
          </div>
        </div>
      </article>
    `;
  }

  // ---------- Home Page ----------
  function renderPopularDishes() {
    const grid = document.getElementById("popular-grid");
    if (!grid) return;
    const top3 = menuItems.filter((i) => i.popular).slice(0, 3);
    grid.innerHTML = top3.map(renderFoodCard).join("");
    initScrollReveal();
  }

  // ---------- Menu Page ----------
  function initMenuPage() {
    const grid = document.getElementById("menu-grid");
    const filterBar = document.getElementById("menu-filters");
    if (!grid || !filterBar) return;

    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get("cat") || "الكل";
    const allowed = ["الكل", "فطار", "غدا", "حلويات", "مشروبات"];
    if (!allowed.includes(activeCat)) activeCat = "الكل";

    function render(cat) {
      activeCat = cat;
      filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.cat === cat);
      });
      const list = cat === "الكل" ? menuItems : menuItems.filter((i) => i.category === cat);
      grid.innerHTML = list.map(renderFoodCard).join("");
      initScrollReveal();
    }

    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      render(btn.dataset.cat);
    });

    render(activeCat);
  }

  // ---------- Reservation Page ----------
  function initReservationPage() {
    const form = document.getElementById("reservation-form");
    if (!form) return;

    const dateInput = document.getElementById("res-date");
    if (dateInput) {
      const today = new Date().toISOString().split("T")[0];
      dateInput.min = today;
      if (!dateInput.value) dateInput.value = today;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("res-name");
      const phoneEl = document.getElementById("res-phone");
      const dateEl = document.getElementById("res-date");
      const timeEl = document.getElementById("res-time");
      const guestsEl = document.getElementById("res-guests");
      const notesEl = document.getElementById("res-notes");
      const fb = document.getElementById("res-feedback");
      const btn = document.getElementById("res-submit-btn");

      [nameEl, phoneEl, dateEl, timeEl, guestsEl].forEach((el) => setFieldError(el, ""));
      fb.className = "form-feedback";

      let valid = true;
      if (nameEl.value.trim().length < 2) {
        setFieldError(nameEl, "من فضلك اكتب اسمك بالكامل.");
        valid = false;
      }
      if (!phoneEl.value.trim()) {
        setFieldError(phoneEl, "من فضلك أدخل رقم الموبايل.");
        valid = false;
      } else if (!isValidEgyptPhone(phoneEl.value)) {
        setFieldError(phoneEl, "رقم الموبايل غير صحيح. اكتب رقم مصري يبدأ بـ 010 أو 011 أو 012 أو 015.");
        valid = false;
      }
      if (!dateEl.value) {
        setFieldError(dateEl, "من فضلك اختر تاريخ الحجز.");
        valid = false;
      }
      if (!timeEl.value) {
        setFieldError(timeEl, "من فضلك اختر وقت الحجز.");
        valid = false;
      }
      const g = Number(guestsEl.value);
      if (!g || g < 1 || g > 20) {
        setFieldError(guestsEl, "عدد الأفراد يجب أن يكون بين 1 و 20 فرد.");
        valid = false;
      }
      if (!valid) return;

      btn.disabled = true;
      btn.textContent = "جاري تأكيد الحجز...";

      try {
        const res = await fetch(apiUrl("/api/reservations"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nameEl.value.trim(),
            phone: phoneEl.value.trim(),
            date: dateEl.value,
            time: timeEl.value,
            guests: g,
            notes: notesEl.value.trim(),
          }),
        });
        const data = await safeParseJson(res);
        if (!res.ok) throw new Error(data.error || "تعذر تسجيل الحجز.");

        form.reset();
        if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
        showFeedback(
          fb,
          "success",
          `تم تأكيد حجزك بنجاح!<br>رقم الحجز: <strong>${esc(data.reservation.id)}</strong> — يوم ${esc(data.reservation.date)} الساعة ${esc(data.reservation.time)} لعدد ${esc(data.reservation.guests)} أفراد.`
        );
        showToast("تم تأكيد الحجز! مستنينك في بيتك مصري");
      } catch (err) {
        showFeedback(
          fb,
          "error",
          esc(err.message || "تعذر الاتصال بالسيرفر. حاول مرة أخرى.")
        );
      } finally {
        btn.disabled = false;
        btn.textContent = "أكد الحجز";
      }
    });
  }

  // ---------- Contact Page ----------
  function initContactPage() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("ct-name");
      const phoneEl = document.getElementById("ct-phone");
      const emailEl = document.getElementById("ct-email");
      const subjectEl = document.getElementById("ct-subject");
      const msgEl = document.getElementById("ct-message");
      const fb = document.getElementById("ct-feedback");
      const btn = document.getElementById("ct-submit-btn");

      [nameEl, phoneEl, msgEl].forEach((el) => setFieldError(el, ""));
      fb.className = "form-feedback";

      let valid = true;
      if (nameEl.value.trim().length < 2) {
        setFieldError(nameEl, "من فضلك اكتب اسمك.");
        valid = false;
      }
      if (!phoneEl.value.trim() && !emailEl.value.trim()) {
        setFieldError(phoneEl, "اكتب رقم موبايل أو بريد إلكتروني للتواصل معاك.");
        valid = false;
      } else if (phoneEl.value.trim() && !isValidEgyptPhone(phoneEl.value)) {
        setFieldError(phoneEl, "رقم الموبايل غير صحيح.");
        valid = false;
      }
      if (msgEl.value.trim().length < 5) {
        setFieldError(msgEl, "من فضلك اكتب رسالتك (٥ حروف على الأقل).");
        valid = false;
      }
      if (!valid) return;

      btn.disabled = true;
      btn.textContent = "جاري الإرسال...";

      try {
        const res = await fetch(apiUrl("/api/messages"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nameEl.value.trim(),
            phone: phoneEl.value.trim(),
            email: emailEl.value.trim(),
            subject: subjectEl.value.trim() || "رسالة من صفحة تواصل معنا",
            message: msgEl.value.trim(),
          }),
        });
        const data = await safeParseJson(res);
        if (!res.ok) throw new Error(data.error || "تعذر إرسال الرسالة.");

        form.reset();
        showFeedback(
          fb,
          "success",
          `رسالتك وصلتنا بنجاح! رقم المتابعة: <strong>${esc(data.entry.id)}</strong><br>فريق بيتك مصري هيرد عليك في أقرب وقت.`
        );
        showToast("تم إرسال رسالتك بنجاح");
      } catch (err) {
        showFeedback(fb, "error", esc(err.message || "تعذر الاتصال بالسيرفر."));
      } finally {
        btn.disabled = false;
        btn.textContent = "إرسال الرسالة";
      }
    });
  }

  // ---------- Admin Dashboard Page ----------
  function initAdminPage() {
    if (document.body.dataset.page !== "admin") return;

    const loginView = document.getElementById("admin-login-view");
    const dashView = document.getElementById("admin-dashboard-view");
    const loginForm = document.getElementById("admin-login-form");
    const loginFb = document.getElementById("admin-login-feedback");
    const logoutBtn = document.getElementById("admin-logout-btn");
    const refreshBtn = document.getElementById("admin-refresh-btn");
    const exportBtn = document.getElementById("admin-export-btn");
    const searchInput = document.getElementById("admin-search");
    const apiConfigBtn = document.getElementById("admin-api-btn");
    const contentWrap = document.getElementById("admin-table-content");

    let activeTab = "orders";
    let adminData = { orders: [], reservations: [], messages: [], summary: {} };

    function getToken() {
      return sessionStorage.getItem(TOKEN_KEY) || "";
    }

    function authHeaders() {
      return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      };
    }

    function statusBadgeClass(status) {
      if (status === "جديد") return "badge-new";
      if (status === "مكتمل" || status === "مؤكد" || status === "تم الرد") return "badge-done";
      if (status === "ملغي") return "badge-cancel";
      return "badge-info";
    }

    function showLogin() {
      loginView.style.display = "grid";
      dashView.style.display = "none";
      if (logoutBtn) logoutBtn.style.display = "none";
    }

    function showDash() {
      loginView.style.display = "none";
      dashView.style.display = "block";
      if (logoutBtn) logoutBtn.style.display = "inline-flex";
    }

    async function fetchAdminData() {
      try {
        const res = await fetch(apiUrl("/api/admin/summary"), { headers: authHeaders() });
        if (res.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          showLogin();
          return;
        }
        if (!res.ok) throw new Error("فشل تحميل البيانات من السيرفر");
        adminData = await res.json();
        showDash();
        renderKpis();
        renderTable();
      } catch (err) {
        showToast(err.message || "تعذر الاتصال بالسيرفر");
      }
    }

    function renderKpis() {
      const s = adminData.summary || {};
      const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      set("kpi-revenue", formatEgp(s.totalRevenue || 0));
      set("kpi-orders", s.ordersCount || 0);
      set("kpi-orders-new", `${s.pendingOrders || 0} جديد`);
      set("kpi-reservations", s.reservationsCount || 0);
      set("kpi-reservations-new", `${s.pendingReservations || 0} جديد`);
      set("kpi-messages", s.messagesCount || 0);
      set("kpi-messages-new", `${s.unreadMessages || 0} غير مقروء`);
      set("tab-count-orders", s.ordersCount || 0);
      set("tab-count-reservations", s.reservationsCount || 0);
      set("tab-count-messages", s.messagesCount || 0);
    }

    function renderTable() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      document.querySelectorAll(".admin-tab").forEach((t) => {
        t.classList.toggle("active", t.dataset.tab === activeTab);
      });

      const matchQuery = (obj) => {
        if (!q) return true;
        return JSON.stringify(obj).toLowerCase().includes(q);
      };

      if (activeTab === "orders") {
        const rows = (adminData.orders || []).filter(matchQuery);
        if (!rows.length) {
          contentWrap.innerHTML = `<div class="empty-state">لا توجد طلبات مسجلة حتى الآن.</div>`;
          return;
        }
        const opts = ["جديد", "قيد التحضير", "في الطريق", "مكتمل", "ملغي"];
        contentWrap.innerHTML = `
          <div class="table-scroll">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>العميل</th>
                  <th>التفاصيل والأصناف</th>
                  <th>الإجمالي</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (o) => `
                  <tr>
                    <td><strong>${esc(o.id)}</strong><br><small style="color:var(--ink-soft)">${esc(o.orderType)}</small></td>
                    <td>
                      <strong>${esc(o.name)}</strong><br>
                      <span dir="ltr">${esc(o.phone)}</span><br>
                      <small style="color:var(--ink-muted)">${esc(o.address)}</small>
                    </td>
                    <td>
                      ${(o.items || []).map((i) => `<div>• ${esc(i.name)} × ${i.qty} (${formatEgp(i.lineTotal)})</div>`).join("")}
                      ${o.notes ? `<small style="color:var(--gold-soft)">ملاحظة: ${esc(o.notes)}</small>` : ""}
                    </td>
                    <td><strong style="color:var(--gold-soft)">${formatEgp(o.total)}</strong></td>
                    <td>
                      <select class="status-select" data-entity="orders" data-id="${esc(o.id)}">
                        ${opts.map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
                      </select>
                      <div style="margin-top:0.35rem"><span class="badge-status ${statusBadgeClass(o.status)}">${esc(o.status)}</span></div>
                    </td>
                    <td><small>${formatDateAr(o.createdAt)}</small></td>
                    <td>
                      <div class="admin-actions-row">
                        <a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="${waLink(o.phone, `أهلاً بحضرتك يا ${o.name}، بنأكد معاك طلبك رقم ${o.id} من مطعم بيتك مصري بإجمالي ${o.total} ج.م.`)}">واتساب</a>
                        <button type="button" class="btn btn-glass btn-sm" data-delete-entity="orders" data-id="${esc(o.id)}">حذف</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`;
      } else if (activeTab === "reservations") {
        const rows = (adminData.reservations || []).filter(matchQuery);
        if (!rows.length) {
          contentWrap.innerHTML = `<div class="empty-state">لا توجد حجوزات مسجلة حتى الآن.</div>`;
          return;
        }
        const opts = ["جديد", "مؤكد", "مكتمل", "ملغي"];
        contentWrap.innerHTML = `
          <div class="table-scroll">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>رقم الحجز</th>
                  <th>العميل</th>
                  <th>الموعد</th>
                  <th>الأفراد</th>
                  <th>ملاحظات</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r) => `
                  <tr>
                    <td><strong>${esc(r.id)}</strong></td>
                    <td><strong>${esc(r.name)}</strong><br><span dir="ltr">${esc(r.phone)}</span></td>
                    <td>${esc(r.date)}<br><small style="color:var(--gold-soft)">${esc(r.time)}</small></td>
                    <td><strong>${esc(r.guests)}</strong> فرد</td>
                    <td>${esc(r.notes || "—")}</td>
                    <td>
                      <select class="status-select" data-entity="reservations" data-id="${esc(r.id)}">
                        ${opts.map((st) => `<option value="${st}" ${r.status === st ? "selected" : ""}>${st}</option>`).join("")}
                      </select>
                      <div style="margin-top:0.35rem"><span class="badge-status ${statusBadgeClass(r.status)}">${esc(r.status)}</span></div>
                    </td>
                    <td>
                      <div class="admin-actions-row">
                        <a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="${waLink(r.phone, `أهلاً بحضرتك يا ${r.name}، تم تأكيد حجز ترابيزتك في بيتك مصري يوم ${r.date} الساعة ${r.time} لعدد ${r.guests} أفراد.`)}">واتساب</a>
                        <button type="button" class="btn btn-glass btn-sm" data-delete-entity="reservations" data-id="${esc(r.id)}">حذف</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`;
      } else {
        const rows = (adminData.messages || []).filter(matchQuery);
        if (!rows.length) {
          contentWrap.innerHTML = `<div class="empty-state">لا توجد رسائل مسجلة حتى الآن.</div>`;
          return;
        }
        const opts = ["جديد", "تمت القراءة", "تم الرد"];
        contentWrap.innerHTML = `
          <div class="table-scroll">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>رقم الرسالة</th>
                  <th>المرسل</th>
                  <th>الموضوع والرسالة</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (m) => `
                  <tr>
                    <td><strong>${esc(m.id)}</strong></td>
                    <td>
                      <strong>${esc(m.name)}</strong><br>
                      ${m.phone ? `<span dir="ltr">${esc(m.phone)}</span><br>` : ""}
                      ${m.email ? `<small dir="ltr">${esc(m.email)}</small>` : ""}
                    </td>
                    <td><strong>${esc(m.subject)}</strong><br><span style="color:var(--ink-muted)">${esc(m.message)}</span></td>
                    <td>
                      <select class="status-select" data-entity="messages" data-id="${esc(m.id)}">
                        ${opts.map((st) => `<option value="${st}" ${m.status === st ? "selected" : ""}>${st}</option>`).join("")}
                      </select>
                      <div style="margin-top:0.35rem"><span class="badge-status ${statusBadgeClass(m.status)}">${esc(m.status)}</span></div>
                    </td>
                    <td><small>${formatDateAr(m.createdAt)}</small></td>
                    <td>
                      <div class="admin-actions-row">
                        ${m.phone ? `<a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="${waLink(m.phone, `أهلاً بحضرتك يا ${m.name}، شكراً لتواصلك مع مطعم بيتك مصري.`)}">واتساب</a>` : ""}
                        <button type="button" class="btn btn-glass btn-sm" data-delete-entity="messages" data-id="${esc(m.id)}">حذف</button>
                      </div>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`;
      }
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const passEl = document.getElementById("admin-password");
        loginFb.className = "form-feedback";
        try {
          const res = await fetch(apiUrl("/api/admin/login"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: passEl.value }),
          });
          const data = await safeParseJson(res);
          if (!res.ok) throw new Error(data.error || "كلمة المرور غير صحيحة.");
          sessionStorage.setItem(TOKEN_KEY, data.token);
          passEl.value = "";
          fetchAdminData();
        } catch (err) {
          showFeedback(loginFb, "error", esc(err.message || "تعذر الاتصال بالسيرفر."));
        }
      });
    }

    document.querySelectorAll(".admin-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        renderTable();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", renderTable);
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        fetchAdminData();
        showToast("تم تحديث البيانات");
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        sessionStorage.removeItem(TOKEN_KEY);
        showLogin();
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", async () => {
        try {
          const res = await fetch(apiUrl(`/api/admin/export/${activeTab}`), {
            headers: { Authorization: `Bearer ${getToken()}` },
          });
          if (!res.ok) throw new Error("فشل التصدير");
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `baytak-masry-${activeTab}.csv`;
          a.click();
          URL.revokeObjectURL(url);
          showToast("تم تحميل ملف Excel (CSV) بنجاح");
        } catch {
          showToast("تعذر تحميل الملف");
        }
      });
    }

    if (apiConfigBtn) {
      apiConfigBtn.addEventListener("click", () => {
        const current = getApiBase();
        const next = window.prompt(
          "أدخل رابط السيرفر (اتركه فارغاً لاستخدام نفس الدومين):",
          current
        );
        if (next === null) return;
        const clean = next.trim().replace(/\/+$/, "");
        if (clean) localStorage.setItem(API_OVERRIDE_KEY, clean);
        else localStorage.removeItem(API_OVERRIDE_KEY);
        showToast("تم حفظ رابط السيرفر");
        if (getToken()) fetchAdminData();
      });
    }

    contentWrap.addEventListener("change", async (e) => {
      const sel = e.target.closest(".status-select");
      if (!sel) return;
      try {
        const res = await fetch(apiUrl(`/api/admin/${sel.dataset.entity}/${sel.dataset.id}`), {
          method: "PATCH",
          headers: authHeaders(),
          body: JSON.stringify({ status: sel.value }),
        });
        if (!res.ok) throw new Error("فشل تحديث الحالة");
        showToast("تم تحديث الحالة بنجاح");
        fetchAdminData();
      } catch (err) {
        showToast(err.message);
      }
    });

    contentWrap.addEventListener("click", async (e) => {
      const del = e.target.closest("[data-delete-entity]");
      if (!del) return;
      if (!window.confirm("هل أنت متأكد من حذف هذا السجل نهائياً؟")) return;
      try {
        const res = await fetch(apiUrl(`/api/admin/${del.dataset.deleteEntity}/${del.dataset.id}`), {
          method: "DELETE",
          headers: authHeaders(),
        });
        if (!res.ok) throw new Error("فشل الحذف");
        showToast("تم الحذف بنجاح");
        fetchAdminData();
      } catch (err) {
        showToast(err.message);
      }
    });

    if (getToken()) fetchAdminData();
    else showLogin();
  }

  // ---------- Boot ----------
  document.addEventListener("DOMContentLoaded", async () => {
    initHeaderAndNav();
    bindGlobalCartTriggers();
    injectCartDrawer();
    updateCartCount();
    initScrollReveal();

    await loadMenuFromServer();
    renderPopularDishes();
    initMenuPage();
    initReservationPage();
    initContactPage();
    initAdminPage();
  });
})();
