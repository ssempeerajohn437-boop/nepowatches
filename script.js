/* NEPOWATCHES: catalogue, shopping bag, WhatsApp checkout and owner dashboard. */

const STORE = {
  products: "nepowatches_products_v1",
  cart: "nepowatches_cart_v1",
  orders: "nepowatches_orders_v1"
};

const WHATSAPP_NUMBER = "0745935143";
const OWNER_PASSWORD = "nepo2026";

const DEFAULT_PRODUCTS = [
  {id:1,name:"Omega Watch",category:"Watches",price:130000,image:"pics/3eba562a4cf440739d80d2a7990b2eab(1).jpg"},
  {id:2,name:"Patek Philippe Watch",category:"Watches",price:150000,image:"pics/0f39723c75114cfa8b8b1906fcbbb0b8.jpg"},
  {id:3,name:"Richard Mille Watch",category:"Watches",price:135000,image:"pics/3fda7e584210441ea3f2aa0538e646b4.jpg"},
  {id:4,name:"Grand Carrera Watch",category:"Watches",price:180000,image:"pics/0f872027e20e4ddba6b2e0ec53671999.jpg"},
  {id:5,name:"Danielle Wallington Watch",category:"Watches",price:120000,image:"pics/3d36d405ae044ca9b93f88d7343d6d9d.jpg"},
  {id:6,name:"Hannah Martin Watch",category:"Watches",price:100000,image:"pics/IMG-20261111-WA0001.jpg"},
  {id:7,name:"Poedagar Watch",category:"Watches",price:100000,image:"pics/IMG-20261111-WA0002.jpg"},
  {id:8,name:"Quartz Watch",category:"Watches",price:105000,image:"pics/IMG-20261111-WA0013.jpg"},
  {id:9,name:"Montblanc Package",category:"Packages",price:165000,image:"pics/IMG-20261111-WA0023.jpg"},
  {id:10,name:"Hublot Package",category:"Packages",price:155000,image:"pics/IMG-20261111-WA0020.jpg"},
  {id:11,name:"Poedagar Package",category:"Packages",price:145000,image:"pics/IMG-20261111-WA0025.jpg"},
  {id:12,name:"CRRJU Package",category:"Packages",price:135000,image:"pics/IMG-20261111-WA0027.jpg"},
  {id:13,name:"Chains and Bracelets",category:"Bracelets",price:70000,image:"pics/IMG-20261111-WA0061.jpg"},
  {id:14,name:"Fashion Chain",category:"Chains",price:70000,image:"pics/IMG-20261111-WA0068.jpg"},
  {id:15,name:"Fashion Accessories",category:"Bracelets",price:70000,image:"pics/IMG-20261111-WA0058.jpg"},
  {id:16,name:"Fashion Chain",category:"Chains",price:125000,image:"pics/IMG-20261111-WA0059.jpg"}
];

function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Could not read saved website data:", error);
    return fallback;
  }
}

function saveStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getProducts() {
  const saved = readStore(STORE.products, null);
  return Array.isArray(saved) ? saved : DEFAULT_PRODUCTS;
}

function setProducts(items) {
  saveStore(STORE.products, items);
}

function getCart() {
  return readStore(STORE.cart, []);
}

function setCart(items) {
  saveStore(STORE.cart, items);
  updateCartCount();
}

function getOrders() {
  return readStore(STORE.orders, []);
}

function money(value) {
  return "UGX " + Number(value || 0).toLocaleString("en-UG");
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[ch]));
}

function updateCartCount() {
  const count = getCart().reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  document.querySelectorAll(".cart-count").forEach(el => {
    el.textContent = count;
  });
}

function addToCart(id) {
  const product = getProducts().find(
    p => Number(p.id) === Number(id)
  );

  if (!product) {
    return alert("This product could not be found.");
  }

  const cart = getCart();

  const existing = cart.find(
    item => Number(item.id) === Number(id)
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({id: product.id, quantity: 1});
  }

  setCart(cart);
  alert(product.name + " has been added to your shopping bag.");
}

function getPageProducts() {
  const path = location.pathname.toLowerCase();
  const all = getProducts();

  if (path.includes("watches.html")) {
    return all.filter(p =>
      ["Watches", "Packages"].includes(p.category)
    );
  }

  if (path.includes("accessories.html")) {
    return all.filter(p =>
      ["Bracelets", "Chains", "Bangles"].includes(p.category)
    );
  }

  return [];
}

function displayProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const empty = document.getElementById("emptyState");

  const query = (
    document.getElementById("searchInput")?.value || ""
  ).trim().toLowerCase();

  const selected =
    document.querySelector(".filter-btn.selected")?.dataset.category || "All";

  const matches = getPageProducts().filter(p =>
    (selected === "All" || p.category === selected) &&
    (
      String(p.name).toLowerCase().includes(query) ||
      String(p.category).toLowerCase().includes(query)
    )
  );

  grid.innerHTML = matches.map(p => `
    <article class="product-card">
      <img src="${safeText(p.image)}"
           alt="${safeText(p.name)}"
           onerror="this.onerror=null;this.src='https://placehold.co/500x400?text=NEPOWATCHES'">

      <div class="product-info">
        <h3>${safeText(p.name)}</h3>
        <p>Category: ${safeText(p.category)}</p>
        <p class="price">${money(p.price)}</p>

        <button class="btn add-to-bag"
                type="button"
                data-id="${Number(p.id)}">
          Add to Bag
        </button>
      </div>
    </article>
  `).join("");

  if (empty) {
    empty.classList.toggle("hidden", matches.length !== 0);
  }
}

function renderCart() {
  const target = document.getElementById("cartItems");
  if (!target) return;

  const products = getProducts();
  const cart = getCart();

  let total = 0;

  if (!cart.length) {
    target.innerHTML = `
      <p class="empty-bag">
        Your shopping bag is empty.
        <a href="watches.html">Continue shopping</a>.
      </p>
    `;
  } else {
    target.innerHTML = cart.map(item => {
      const p = products.find(
        product => Number(product.id) === Number(item.id)
      );

      if (!p) return "";

      const subtotal = Number(p.price) * Number(item.quantity);
      total += subtotal;

      return `
        <article class="cart-item">
          <img src="${safeText(p.image)}" alt="${safeText(p.name)}">

          <div class="cart-item-info">
            <h3>${safeText(p.name)}</h3>
            <p>${money(p.price)} each</p>
            <strong>${money(subtotal)}</strong>

            <div class="quantity-controls">
              <button type="button"
                      data-cart-action="minus"
                      data-id="${p.id}">−</button>

              <span>${item.quantity}</span>

              <button type="button"
                      data-cart-action="plus"
                      data-id="${p.id}">+</button>

              <button type="button"
                      class="remove-item"
                      data-cart-action="remove"
                      data-id="${p.id}">
                Remove
              </button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  const totalEl = document.getElementById("cartTotal");

  if (totalEl) {
    totalEl.textContent = money(total);
  }

  const checkout = document.getElementById("checkoutButton");

  if (checkout) {
    checkout.disabled = cart.length === 0;
  }
}

function changeCart(action, id) {
  let cart = getCart();

  const item = cart.find(
    x => Number(x.id) === Number(id)
  );

  if (!item) return;

  if (action === "plus") item.quantity++;
  if (action === "minus") item.quantity--;

  if (action === "remove" || item.quantity <= 0) {
    cart = cart.filter(x => Number(x.id) !== Number(id));
  }

  setCart(cart);
  renderCart();
}

function checkoutWhatsApp() {
    const cart = getCart();
    const products = getProducts();

    if (!cart.length) {
        return alert("Your shopping bag is empty.");
    }

    const name = document.getElementById("buyerName")?.value.trim() || "";
    const phone = document.getElementById("buyerPhone")?.value.trim() || "";
    const orderMethod = document.getElementById("orderMethod")?.value || "";
    const locationText = document.getElementById("buyerLocation")?.value.trim() || "";

    if (!name || !phone) {
        return alert("Please enter your name and phone number.");
    }

    if (!orderMethod) {
        return alert("Please choose Shop Pickup or Home Delivery.");
    }

    if (orderMethod === "Home Delivery" && !locationText) {
        return alert("Please enter your delivery location.");
    }

    const finalLocation = orderMethod === "Shop Pickup"
        ? "NEPOWATCHES, Muto Complex, Room 39, Masaka"
        : locationText;

    let total = 0;

    const lines = cart.map(item => {
        const p = products.find(x => Number(x.id) === Number(item.id));
        if (!p) return "";

        const sub = Number(p.price) * Number(item.quantity);
        total += sub;

        return `- ${p.name} x ${item.quantity}: ${money(sub)}`;
    }).filter(Boolean);

    const order = {
        id: "NP-" + Date.now(),
        date: new Date().toISOString(),
        name,
        phone,
        orderMethod,
        location: finalLocation,
        items: cart.map(item => ({...item})),
        total,
        status: "Pending"
    };

    const orders = getOrders();
    orders.unshift(order);
    saveStore(STORE.orders, orders);

    const message = `
Hello NEPOWATCHES, I would like to place an order.

Order: ${order.id}
Name: ${name}
Phone: ${phone}
Order Method: ${orderMethod}
Location: ${finalLocation}

Items:
${lines.join("\n")}

TOTAL: ${money(total)}

Please confirm my order.
`;

    window.open(
        `https://wa.me/256745935143?text=${encodeURIComponent(message)}`,
        "_blank"
    );

    setCart([]);
    renderCart();

    const feedback = document.getElementById("checkoutFeedback");

    if (feedback) {
        feedback.textContent =
            `Order ${order.id} has been prepared. Complete sending it in WhatsApp.`;
    }
}
function renderAdminProducts() {
  const body = document.getElementById("adminProducts");
  if (!body) return;

  body.innerHTML = getProducts().map(p => `
    <tr>
      <td>${safeText(p.name)}</td>
      <td>${safeText(p.category)}</td>
      <td>${money(p.price)}</td>

      <td>
        <button class="small-btn edit-product" data-id="${p.id}">
          Edit
        </button>

        <button class="small-btn danger delete-product" data-id="${p.id}">
          Delete
        </button>
      </td>
    </tr>
  `).join("");

  const count = document.getElementById("adminProductCount");

  if (count) {
    count.textContent = getProducts().length;
  }

  const orderCount = document.getElementById("adminOrderCount");

  if (orderCount) {
    orderCount.textContent = getOrders().length;
  }

  renderAdminOrders();
}

function renderAdminOrders() {
    const body = document.getElementById("adminOrders");
    if (!body) return;

    body.innerHTML = getOrders().map(order => `
        <tr>
            <td>${safeText(order.id)}</td>

            <td>${safeText(order.name)}</td>

            <td>${money(order.total)}</td>

            <td>
                <span class="order-status ${String(order.status).toLowerCase()}">
                    ${safeText(order.status)}
                </span>
            </td>

            <td>
                ${new Date(order.date).toLocaleString()}
            </td>

            <td>
                ${
                    order.status === "Completed"
                    ?
                    `<button class="small-btn completed-btn" disabled>
                        Completed
                    </button>`
                    :
                    `<button
                        class="small-btn complete-order"
                        data-id="${safeText(order.id)}">
                        Complete Order
                    </button>`
                }
            </td>
        </tr>
    `).join("") || `
        <tr>
            <td colspan="6">No orders recorded yet.</td>
        </tr>
    `;
    // AUTOMATIC TOTAL SALES CALCULATION
    const allOrders = getOrders();

    // Only count completed orders
    const completedOrders = allOrders.filter(
        order => order.status === "Completed"
    );

    // Calculate total money earned
    const totalSales = completedOrders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
    );

    // Display total sales
    const salesElement = document.getElementById("adminTotalSales");

    if (salesElement) {
        salesElement.textContent = money(totalSales);
    }

    // Display number of completed orders
    const completedElement = document.getElementById("adminCompletedCount");

    if (completedElement) {
        completedElement.textContent = completedOrders.length;
    }
}

function resetProductForm() {
  const form = document.getElementById("productForm");
  if (!form) return;

  form.reset();

  document.getElementById("editProductId").value = "";

  document.getElementById("saveProductButton").textContent =
    "Add Product";
}

document.addEventListener("click", event => {

  const add = event.target.closest(".add-to-bag");

  if (add) {
    addToCart(add.dataset.id);
  }

  const cartButton = event.target.closest("[data-cart-action]");

  if (cartButton) {
    changeCart(
      cartButton.dataset.cartAction,
      cartButton.dataset.id
    );
  }

  const edit = event.target.closest(".edit-product");

  if (edit) {
    const p = getProducts().find(
      x => Number(x.id) === Number(edit.dataset.id)
    );

    if (!p) return;

    document.getElementById("editProductId").value = p.id;
    document.getElementById("productName").value = p.name;
    document.getElementById("productCategory").value = p.category;
    document.getElementById("productPrice").value = p.price;
    document.getElementById("productImage").value = p.image;

    document.getElementById("saveProductButton").textContent =
      "Update Product";

    document.getElementById("productForm").scrollIntoView({
      behavior: "smooth"
    });
  }

  const del = event.target.closest(".delete-product");

  if (del && confirm("Delete this product?")) {
    setProducts(
      getProducts().filter(
        p => Number(p.id) !== Number(del.dataset.id)
      )
    );

    renderAdminProducts();
    displayProducts();
  }
});

document.addEventListener("DOMContentLoaded", () => {

  updateCartCount();
  displayProducts();
  renderCart();

  const search = document.getElementById("searchInput");

  if (search) {
    search.addEventListener("input", displayProducts);
  }

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {

      document.querySelectorAll(".filter-btn").forEach(b => {
        b.classList.remove("selected");
      });

      button.classList.add("selected");
      displayProducts();
    });
  });

  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();

      const name =
        document.getElementById("contactName").value.trim();

      const phone =
        document.getElementById("contactPhone").value.trim();

      const message =
        document.getElementById("contactMessage").value.trim();

      const feedback =
        document.getElementById("contactFeedback");

      if (!/^[0-9+\s()-]{7,20}$/.test(phone)) {
        feedback.textContent = "Please enter a valid phone number.";
        return;
      }

      feedback.textContent =
        "WhatsApp is opening. Press Send to deliver your message.";

      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          `NEPOWATCHES CUSTOMER MESSAGE\nName: ${name}\nPhone: ${phone}\nMessage: ${message}`
        )}`,
        "_blank",
        "noopener"
      );

      contactForm.reset();
    });
  }

  const checkout = document.getElementById("checkoutButton");

  if (checkout) {
    checkout.addEventListener("click", checkoutWhatsApp);
  }

  const login = document.getElementById("ownerLoginForm");

  if (login) {
    login.addEventListener("submit", event => {
      event.preventDefault();

      const entered =
        document.getElementById("ownerPassword").value;

      if (entered !== OWNER_PASSWORD) {
        document.getElementById("loginError").textContent =
          "Incorrect password. Try again.";
        return;
      }

      sessionStorage.setItem("nepowatches_owner_session", "yes");
      showDashboard();
    });
  }

  const logout = document.getElementById("logoutButton");

  if (logout) {
    logout.addEventListener("click", () => {
      sessionStorage.removeItem("nepowatches_owner_session");
      location.reload();
    });
  }

  if (
    document.getElementById("ownerDashboard") &&
    sessionStorage.getItem("nepowatches_owner_session") === "yes"
  ) {
    showDashboard();
  }

  const productForm = document.getElementById("productForm");

  if (productForm) {
    productForm.addEventListener("submit", event => {
      event.preventDefault();

      const items = getProducts();

      const editId =
        document.getElementById("editProductId").value;

      const data = {
        id: editId
          ? Number(editId)
          : Math.max(0, ...items.map(p => Number(p.id))) + 1,

        name: document.getElementById("productName").value.trim(),

        category:
          document.getElementById("productCategory").value,

        price:
          Number(document.getElementById("productPrice").value),

        image:
          document.getElementById("productImage").value.trim()
      };

      if (
        !data.name ||
        !data.image ||
        !Number.isFinite(data.price) ||
        data.price <= 0
      ) {
        return alert(
          "Enter a product name, valid price and image path."
        );
      }

      if (editId) {
        setProducts(
          items.map(p =>
            Number(p.id) === Number(editId) ? data : p
          )
        );
      } else {
        items.push(data);
        setProducts(items);
      }

      resetProductForm();
      renderAdminProducts();

      alert("Product saved successfully.");
    });
  }

  const cancel = document.getElementById("cancelEdit");

  if (cancel) {
    cancel.addEventListener("click", resetProductForm);
  }

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }
});

function showDashboard() {
  document.getElementById("ownerLogin").classList.add("hidden");

  document.getElementById("ownerDashboard").classList.remove("hidden");

  renderAdminProducts();
}
// COMPLETE CUSTOMER ORDER
document.addEventListener("click", function(event) {

    const button = event.target.closest(".complete-order");

    if (!button) return;

    const orderId = button.dataset.id;

    const confirmComplete = confirm(
        "Are you sure you want to mark this order as completed?"
    );

    if (!confirmComplete) return;

    const orders = getOrders();

    const order = orders.find(
        item => String(item.id) === String(orderId)
    );

    if (!order) {
        alert("Order could not be found.");
        return;
    }

    if (order.status === "Completed") {
        alert("This order is already completed.");
        return;
    }

    order.status = "Completed";

    order.completedAt = new Date().toISOString();

    saveStore(STORE.orders, orders);

    renderAdminOrders();

    alert("Customer order completed successfully!");
});
// SHOW DELIVERY OR PICKUP INFORMATION

document.addEventListener("DOMContentLoaded", function() {

    const method = document.getElementById("orderMethod");

    const deliveryBox =
        document.getElementById("deliveryLocationBox");

    const pickupMessage =
        document.getElementById("pickupMessage");

    if (!method) return;

    method.addEventListener("change", function() {

        if (this.value === "Home Delivery") {
            deliveryBox.classList.remove("hidden");
            pickupMessage.classList.add("hidden");
        }

        else if (this.value === "Shop Pickup") {
            deliveryBox.classList.add("hidden");
            pickupMessage.classList.remove("hidden");
        }

        else {
            deliveryBox.classList.add("hidden");
            pickupMessage.classList.add("hidden");
        }

    });

});