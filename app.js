
(() => {
  "use strict";

  const cfg = window.TECHWISE_CONFIG || {};

  const hasSupabaseConfig =
    cfg.SUPABASE_URL &&
    !cfg.SUPABASE_URL.includes("YOUR-PROJECT") &&
    cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");

  const supabase = hasSupabaseConfig && window.supabase
    ? window.supabase.createClient(
      cfg.SUPABASE_URL,
      cfg.SUPABASE_ANON_KEY
    )
    : null;

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const money = n =>
    "LKR " + Number(n || 0).toLocaleString("en-LK", {
      maximumFractionDigits: 2
    });

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  const placeholderImage =
    "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85";

  let products = [];
  let activeFilter = "All";
  let searchTerm = "";
  let cart = readCart();

  // ==========================================
  // HAPTIC FEEDBACK
  // ==========================================

  function haptic(type = "light") {
    if (!("vibrate" in navigator)) return;

    const patterns = {
      light: 12,
      medium: 22,
      success: [15, 35, 20],
      remove: [25, 30, 15]
    };

    navigator.vibrate(patterns[type] || 12);
  }

  // ==========================================
  // CART STORAGE
  // ==========================================

  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem("tw_cart") || "[]");

      return Array.isArray(saved)
        ? saved.filter(x => x && x.id != null)
          .map(x => ({
            ...x,
            id: String(x.id),
            qty: Math.max(1, Number(x.qty) || 1),
            price: Number(x.price) || 0
          }))
        : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem("tw_cart", JSON.stringify(cart));
    renderCart();
  }

  function notify(message) {
    const t = $("#toast");
    if (!t) return;

    t.textContent = message;
    t.classList.add("show");

    clearTimeout(notify.timer);

    notify.timer = setTimeout(() => {
      t.classList.remove("show");
    }, 2600);
  }

  // ==========================================
  // PRODUCT NORMALIZATION
  // ==========================================

  function normalizeProduct(p) {
    const searchableValues = Object.values(p).flatMap(value => {
      if (value == null) return [];

      if (typeof value === "string" || typeof value === "number") {
        return [String(value)];
      }

      if (Array.isArray(value)) {
        return value.map(String);
      }

      return [];
    });

    return {
      id: String(p.id),
      name: p.name || p.name_en || p.name_si || "Untitled product",
      category: p.category || "Accessories",
      price: Number(p.price || 0),
      oldPrice: Number(p.old_price || p.oldPrice || 0),
      image: p.image_url || p.image || placeholderImage,
      description: p.description || "",
      stock: Number(p.stock ?? 99),
      featured: !!p.featured,
      active: p.is_active !== false,

      searchText: searchableValues.join(" ")
    };
  }

  // ==========================================
  // DEMO PRODUCTS
  // ==========================================

  const demoProducts = [
    {
      id: "demo-1",
      name: "AirBeat Pro Earbuds",
      category: "Earbuds",
      price: 8990,
      oldPrice: 10990,
      image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85",
      description: "Immersive everyday audio in a compact wireless design.",
      stock: 12,
      featured: true
    },
    {
      id: "demo-2",
      name: "Studio Wireless Headphones",
      category: "Headphones",
      price: 14990,
      oldPrice: 17990,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
      description: "Comfortable over-ear listening with a clean, modern profile.",
      stock: 8,
      featured: true
    },
    {
      id: "demo-3",
      name: "PowerCore 20K",
      category: "Power Banks",
      price: 7990,
      oldPrice: 8990,
      image: "https://images.unsplash.com/photo-1609592424833-7d3c7b5f5c9d?auto=format&fit=crop&w=900&q=85",
      description: "Reliable portable power for your everyday devices.",
      stock: 15,
      featured: true
    },
    {
      id: "demo-4",
      name: "Compact Bluetooth Speaker",
      category: "Accessories",
      price: 6490,
      oldPrice: 0,
      image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85",
      description: "Bring your favourite sound wherever the day takes you.",
      stock: 6,
      featured: false
    },
    {
      id: "demo-5",
      name: "True Wireless Mini",
      category: "Earbuds",
      price: 5490,
      oldPrice: 0,
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=85",
      description: "Lightweight wireless earbuds made for daily listening.",
      stock: 20,
      featured: false
    },
    {
      id: "demo-6",
      name: "Everyday USB-C Charger",
      category: "Accessories",
      price: 3290,
      oldPrice: 3990,
      image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85",
      description: "A compact charging companion for compatible devices.",
      stock: 25,
      featured: false
    },
    {
      id: "demo-7",
      name: "Slim 10K Power Bank",
      category: "Power Banks",
      price: 5990,
      oldPrice: 0,
      image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85",
      description: "Pocket-friendly backup power for busy days.",
      stock: 9,
      featured: false
    },
    {
      id: "demo-8",
      name: "On-Ear Wireless",
      category: "Headphones",
      price: 9990,
      oldPrice: 11990,
      image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85",
      description: "A balanced sound experience with all-day comfort.",
      stock: 5,
      featured: false
    }
  ].map(normalizeProduct);

  // ==========================================
  // LOAD PRODUCTS FROM SUPABASE
  // ==========================================

  async function loadProducts() {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false });

        if (error) throw error;

        products = (data || []).map(normalizeProduct);

        $("#resultCount").textContent =
          `${products.length} products`;

        renderProducts();
        return;

      } catch (err) {
        console.error("Supabase products:", err);
        notify("Could not load database products. Showing preview collection.");
      }
    } else {
      $("#resultCount").textContent =
        "Preview collection · connect Supabase to go live";
    }

    products = demoProducts;
    renderProducts();
  }

  // ==========================================
  // PRODUCT FILTERING
  // ==========================================

  function filteredProducts() {
    const terms = searchTerm
      .normalize("NFKC")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return products.filter(p => {
      const categoryMatch =
        activeFilter === "All" ||
        p.category.toLowerCase() === activeFilter.toLowerCase();

      const searchableText = (
        p.searchText ||
        `${p.name} ${p.category} ${p.description} ${p.price}`
      ).normalize("NFKC").toLowerCase();

      const searchMatch = terms.every(term =>
        searchableText.includes(term)
      );

      return categoryMatch && searchMatch;
    });
  }

  // ==========================================
  // RENDER PRODUCTS
  // ==========================================

  function renderProducts() {
    const list = filteredProducts();

    $("#resultCount").textContent =
      `${list.length} ${list.length === 1 ? "product" : "products"}`;

    $("#emptyState").hidden = !!list.length;

    $("#productGrid").innerHTML = list.map((p, i) => `
      <article class="product-card" style="--delay:${i * 55}ms">

        <button
          class="product-image"
          data-view="${escapeHTML(p.id)}"
          aria-label="View ${escapeHTML(p.name)}">

          <img
            src="${escapeHTML(p.image)}"
            alt="${escapeHTML(p.name)}"
            loading="lazy"
            onerror="this.src='${placeholderImage}'">

          ${p.oldPrice > p.price
        ? `<span class="sale-tag">SPECIAL PRICE</span>`
        : ""}

          <span class="quick-view">Quick view ↗</span>
        </button>

        <div class="product-info">
          <div>
            <span class="product-category">
              ${escapeHTML(p.category)}
            </span>

            <h3>${escapeHTML(p.name)}</h3>
          </div>

          <div class="product-price">
            <b>${money(p.price)}</b>

            ${p.oldPrice > p.price
        ? `<del>${money(p.oldPrice)}</del>`
        : ""}
          </div>
        </div>

        <button
          class="add-button"
          data-add="${escapeHTML(p.id)}"
          ${p.stock <= 0 ? "disabled" : ""}>

          ${p.stock <= 0 ? "Out of stock" : "Add to bag"}
          <span>+</span>
        </button>

      </article>
    `).join("");
  }

  function findProduct(id) {
    return products.find(p => p.id === String(id));
  }

  // ==========================================
  // ADD TO CART - NO DUPLICATE PRODUCTS
  // ==========================================

  function addToCart(id) {
    const p = findProduct(id);

    if (!p || p.stock <= 0) {
      haptic("medium");
      notify("Product is currently unavailable.");
      return;
    }

    const item = cart.find(x => x.id === p.id);

    if (item) {

      if (item) {
        item.qty += 0;
      } else {
        cart.push({
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.image,
          qty: 1
        });
      }

      haptic("success");
      saveCart();
      notify("Added to your bag.");

      // Same product: increase quantity only
      item.qty += 1;

    } else {

      // New product: add one cart entry
      cart.push({
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.image,
        qty: 1
      });

    }

    haptic("success");
    saveCart();
    notify("Added to your bag.");
  }

  // ==========================================
  // RENDER CART
  // ==========================================

  function renderCart() {
    const count = cart.reduce((n, x) => n + x.qty, 0);

    const total = cart.reduce(
      (n, x) => n + x.price * x.qty,
      0
    );

    $("#cartCount").textContent = count;
    $("#drawerCount").textContent = `(${count})`;

    const deliveryFee = cart.length > 0 ? 420 : 0;
    const grandTotal = total + deliveryFee;

    $("#cartSubtotal").textContent = money(total);
    $("#checkoutTotal").textContent = money(grandTotal);

    $("#cartItems").innerHTML = cart.length
      ? cart.map(x => `
        <div class="cart-item">

          <img
            src="${escapeHTML(x.image)}"
            alt="${escapeHTML(x.name)}">

          <div class="cart-item-info">

            <b>${escapeHTML(x.name)}</b>

            <span>${money(x.price)}</span>

            <div class="qty-control">

              <button
                data-qty="${escapeHTML(x.id)}"
                data-step="-1"
                aria-label="Decrease quantity">
                −
              </button>

              <span>${x.qty}</span>

              <button
                data-qty="${escapeHTML(x.id)}"
                data-step="1"
                aria-label="Increase quantity">
                +
              </button>

            </div>
          </div>

          <button
            class="remove-item"
            data-remove="${escapeHTML(x.id)}"
            aria-label="Remove item">
            ×
          </button>

        </div>
      `).join("")
      : `
        <div class="cart-empty">
          <span>✳</span>
          <b>Your bag is waiting.</b>
          <p>Find something useful for your everyday.</p>
          <button class="text-link" id="emptyShop">
            Explore the collection ↗
          </button>
        </div>
      `;

    $("#checkoutOpen").disabled = !cart.length;
  }

  // ==========================================
  // CART DRAWER
  // ==========================================

  function openCart() {
    $("#cartDrawer").classList.add("open");
    $("#overlay").classList.add("visible");

    $("#cartDrawer").setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#overlay").classList.remove("visible");

    $("#cartDrawer").setAttribute("aria-hidden", "true");
  }

  // ==========================================
  // MODALS
  // ==========================================

  function openModal(id) {
    $("#" + id).classList.add("visible");

    $("#" + id).setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");
  }

  function closeModal(id) {
    $("#" + id).classList.remove("visible");

    $("#" + id).setAttribute("aria-hidden", "true");

    if (!$(".modal-wrap.visible")) {
      document.body.classList.remove("modal-open");
    }
  }

  // ==========================================
  // PRODUCT QUICK VIEW
  // ==========================================

  function showProduct(id) {
    const p = findProduct(id);
    if (!p) return;

    $("#productModalContent").innerHTML = `
      <div class="product-detail-image">
        <img
          src="${escapeHTML(p.image)}"
          alt="${escapeHTML(p.name)}">
      </div>

      <div class="product-detail-copy">

        <span class="eyebrow dark-eyebrow">
          ${escapeHTML(p.category)}
        </span>

        <h2>${escapeHTML(p.name)}</h2>

        <div class="detail-price">
          ${money(p.price)}

          ${p.oldPrice > p.price
        ? `<del>${money(p.oldPrice)}</del>`
        : ""}
        </div>

        <p>${escapeHTML(p.description)}</p>

        <div class="stock-note">
          ${p.stock > 0
        ? `● In stock (${p.stock} available)`
        : "Currently out of stock"}
        </div>

        <button
          class="btn btn-dark detail-add"
          data-add="${escapeHTML(p.id)}"
          ${p.stock <= 0 ? "disabled" : ""}>

          Add to bag — ${money(p.price)} ↗
        </button>

        <div class="detail-footnote">
          Need help choosing? Contact our team for product details.
        </div>

      </div>
    `;

    openModal("productModal");
  }

  // ==========================================
  // CHECKOUT
  // ==========================================

  function openCheckout() {
    if (!cart.length) return;

    closeCart();

    $("#checkoutMessage").textContent = "";

    openModal("checkoutModal");
  }

  function orderPayload(form) {
    const data = new FormData(form);

    const customer = {
      name: data.get("name").trim(),
      phone: data.get("phone").trim(),
      address: data.get("address").trim(),
      city: data.get("city").trim(),
      email: data.get("email").trim(),
      note: data.get("note").trim()
    };

    const items = cart.map(x => ({
      product_id: x.id.startsWith("demo-") ? null : x.id,
      name: x.name,
      price: x.price,
      quantity: x.qty
    }));

    const subtotal = cart.reduce(
      (n, x) => n + x.price * x.qty,
      0
    );

    const deliveryFee = cart.length > 0 ? 420 : 0;

    const total = subtotal + deliveryFee;

    return {
      customer,
      items,
      subtotal,
      deliveryFee,
      total
    };
  }

  // ==========================================
  // WHATSAPP ORDER
  // ==========================================


  function whatsappOrder(payload) {
    const number = String(cfg.WHATSAPP_NUMBER || "")
      .replace(/\D/g, "");

    if (!number || number.length < 10) {
      $("#checkoutMessage").textContent =
        "Please configure your WhatsApp number.";
      return;
    }

    // Generate Order ID
    const orderId = "TW-" +
      Date.now().toString().slice(-8);

    // Sri Lanka date and time
    const orderDate = new Date().toLocaleString(
      "en-GB",
      {
        timeZone: "Asia/Colombo",
        dateStyle: "full",
        timeStyle: "medium"
      }
    );

    // Order items
    const lines = payload.items.map((item, index) =>
      `${index + 1}. *${item.name}*
   Qty: ${item.quantity} x Rs.${item.price.toLocaleString("en-LK")} = Rs.${(item.price * item.quantity).toLocaleString("en-LK")}`
    ).join("\n\n");

    const message = `
🛒 *New Order - TECHWISE.LK*

📦 *Order ID:* ${orderId}
📅 *Order Date:* ${orderDate}

*Order Details:*

${lines}

----------------------------
Subtotal: Rs.${payload.subtotal.toLocaleString("en-LK")}
Delivery: Rs.${payload.deliveryFee.toLocaleString("en-LK")}
*Total: Rs.${payload.total.toLocaleString("en-LK")}*

👤 *Customer Details:*

Name: ${payload.customer.name}
Phone: ${payload.customer.phone}
Address: ${payload.customer.address}
City: ${payload.customer.city}
${payload.customer.email ? `Email: ${payload.customer.email}` : ""}
${payload.customer.note ? `Note: ${payload.customer.note}` : ""}

----------------------------

Please confirm availability and delivery details.

Thank you for shopping with *TECHWISE.LK* ❤️
  `.trim();

    const url =
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");

    $("#checkoutMessage").textContent =
      "Your order is ready! Please press Send on WhatsApp.";
  }


  // ==========================================
  // ALL CLICK EVENTS
  // ==========================================

  document.addEventListener("click", e => {

    // ADD TO BAG
    const add = e.target.closest("[data-add]");

    if (add) {
      addToCart(add.dataset.add);

      if (add.closest(".product-modal")) {
        closeModal("productModal");
      }

      return;
    }

    // PRODUCT QUICK VIEW
    const view = e.target.closest("[data-view]");

    if (view) {
      showProduct(view.dataset.view);
      return;
    }

    // QUANTITY + / -
    const qty = e.target.closest("[data-qty]");

    if (qty) {
      const x = cart.find(v => v.id === qty.dataset.qty);

      if (x) {
        haptic("light");
        x.qty += Number(qty.dataset.step);

        if (x.qty < 1) {
          cart = cart.filter(v => v !== x);
        }

        saveCart();
      }

      return;
    }

    // REMOVE PRODUCT
    const rem = e.target.closest("[data-remove]");

    if (rem) {
      haptic("remove");

      cart = cart.filter(x => x.id !== rem.dataset.remove);

      saveCart();

      notify("Item removed.");

      return;
    }

    // CATEGORY BUTTON
    const cat = e.target.closest("[data-category]");

    if (cat) {
      setFilter(cat.dataset.category);

      document.querySelector("#shop").scrollIntoView({
        behavior: "smooth"
      });

      return;
    }

    // FILTER BUTTON
    const tab = e.target.closest("[data-filter]");

    if (tab) {
      setFilter(tab.dataset.filter);
      return;
    }

    // CLOSE MODAL
    const close = e.target.closest("[data-close]");

    if (close) {
      closeModal(close.dataset.close);
      return;
    }

    // EMPTY CART SHOP BUTTON
    const emptyShop = e.target.closest("#emptyShop");

    if (emptyShop) {
      closeCart();

      document.querySelector("#shop").scrollIntoView({
        behavior: "smooth"
      });

      return;
    }

  });

  // ==========================================
  // FILTER SYSTEM
  // ==========================================

  function setFilter(value) {
    activeFilter = value;

    $$("[data-filter]").forEach(b => {
      b.classList.toggle(
        "active",
        b.dataset.filter === value
      );
    });

    renderProducts();
  }

  // ==========================================
  // CART CONTROLS
  // ==========================================

  $("#cartOpen").addEventListener("click", () => {
    haptic("light");
    openCart();
  });

  $("#cartClose").addEventListener("click", () => {
    haptic("light");
    closeCart();
  });

  $("#overlay").addEventListener("click", closeCart);

  $("#continueShopping").addEventListener("click", closeCart);

  $("#checkoutOpen").addEventListener("click", openCheckout);

  // ==========================================
  // CHECKOUT FORM
  // ==========================================

  $("#checkoutForm").addEventListener("submit", e => {
    e.preventDefault();

    if (!e.currentTarget.reportValidity()) return;

    haptic("success");

    whatsappOrder(orderPayload(e.currentTarget));
  });

  // ==========================================
  // SEARCH
  // ==========================================

  $("#searchToggle").addEventListener("click", () => {
    haptic("light");

    $("#searchPanel").classList.add("visible");

    $("#searchPanel").setAttribute("aria-hidden", "false");

    $("#searchInput").focus();
  });

  function closeSearch() {
    $("#searchPanel").classList.remove("visible");

    $("#searchPanel").setAttribute("aria-hidden", "true");

    $("#searchInput").value = "";

    searchTerm = "";

    renderProducts();
  }

  $("#searchClose").addEventListener("click", closeSearch);

  $("#searchInput").addEventListener("input", e => {
    searchTerm = e.target.value
      .normalize("NFKC")
      .trim()
      .toLowerCase();

    renderProducts();

    document.querySelector("#shop").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  // ==========================================
  // MODAL BACKDROP
  // ==========================================

  $$(".modal-wrap").forEach(m => {
    m.addEventListener("click", e => {
      if (e.target === m) {
        closeModal(m.id);
      }
    });
  });

  // ==========================================
  // MOBILE NAVIGATION
  // ==========================================

  $("#menuToggle").addEventListener("click", () => {
    haptic("light");

    document
      .querySelector(".desktop-nav")
      .classList.toggle("nav-open");
  });

  $$(".desktop-nav a").forEach(a => {
    a.addEventListener("click", () => {
      document
        .querySelector(".desktop-nav")
        .classList.remove("nav-open");
    });
  });

  // ==========================================
  // ESCAPE KEY
  // ==========================================

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeCart();
      closeSearch();

      $$(".modal-wrap.visible").forEach(m => {
        closeModal(m.id);
      });
    }
  });

  // ==========================================
  // PRODUCT FINDER
  // ==========================================

  let finderCategory = "Earbuds";

  function updateFinder(category) {
    finderCategory = category;

    $$("#finderOptions [data-finder]").forEach(b => {
      b.classList.toggle(
        "active",
        b.dataset.finder === category
      );
    });

    const labels = {
      "Earbuds": [
        "Explore wireless earbuds",
        "Compact sound for every day."
      ],
      "Power Banks": [
        "Find your power bank",
        "Stay charged wherever you go."
      ],
      "Headphones": [
        "Explore headphones",
        "Settle in and enjoy your sound."
      ],
      "Accessories": [
        "Browse everyday accessories",
        "Small upgrades for your setup."
      ]
    };

    const item = labels[category] || labels.Earbuds;

    $("#finderResult").innerHTML = `
      <span>OUR PICK FOR YOU</span>
      <b>${item[0]}</b>
      <small>${item[1]}</small>
      <button data-finder-go="${escapeHTML(category)}">
        Show me ↗
      </button>
    `;
  }

  $("#finderOptions").addEventListener("click", e => {
    const b = e.target.closest("[data-finder]");

    if (b) {
      haptic("light");
      updateFinder(b.dataset.finder);
    }
  });

  $("#finderResult").addEventListener("click", e => {
    const b = e.target.closest("[data-finder-go]");

    if (b) {
      haptic("light");

      setFilter(b.dataset.finder);

      document.querySelector("#shop").scrollIntoView({
        behavior: "smooth"
      });
    }
  });

  // ==========================================
  // MOBILE STICKY CART BAR
  // ==========================================

  const mobileBar = document.createElement("button");

  mobileBar.className = "mobile-cart-bar";
  mobileBar.id = "mobileCartBar";

  mobileBar.innerHTML = `
    <span>View your bag</span>
    <b id="mobileCartTotal">LKR 0</b>
    <i id="mobileCartQty">0</i>
  `;

  mobileBar.addEventListener("click", () => {
    haptic("light");
    openCart();
  });

  document.body.appendChild(mobileBar);

  // ==========================================
  // UPDATE MOBILE CART BAR
  // ==========================================

  const originalRenderCart = renderCart;

  renderCart = function () {
    originalRenderCart();

    const total = cart.reduce(
      (n, x) => n + x.price * x.qty,
      0
    );

    const count = cart.reduce(
      (n, x) => n + x.qty,
      0
    );

    $("#mobileCartTotal").textContent = money(total);

    $("#mobileCartQty").textContent = count;

    mobileBar.classList.toggle("visible", count > 0);
  };

  // ==========================================
  // INITIALIZE WEBSITE
  // ==========================================

  $("#year").textContent = new Date().getFullYear();

  renderCart();

  loadProducts();

})();
