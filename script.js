// Catalog Collection Data
const PRODUCTS = [
    {
        id: "mat-01",
        name: "Minimalist Leather Desk Mat",
        price: 45.00,
        category: "DESK ESSENTIALS",
        image: "images/desk-mat.jpg",
        desc: "Upgrade your desk setup with our ultra-smooth vegan leather desk mat. Features a non-slip felt base, water-resistant surface coating, and subtle border stitching.",
        specs: ["Dimensions: 900mm x 400mm", "Material: PU Vegan Leather", "Base: Anti-slip Suede"]
    },
    {
        id: "stand-02",
        name: "Aluminum Laptop Riser",
        price: 65.00,
        category: "HARDWARE ACCESSORIES",
        image: "images/desk-mat.jpg",
        desc: "Elevate your screen to eye level. Ergonomically engineered from solid anodized aluminum to maximize cooling airflow and reduce neck strain.",
        specs: ["Compatibility: 13\" to 16\" Laptops", "Material: Anodized Aluminum", "Angle: Fixed 15 Degrees"]
    },
    {
        id: "cable-03",
        name: "Magnetic Cable Organizer",
        price: 25.00,
        category: "CABLE MANAGEMENT",
        image: "images/cable-block.jpg",
        desc: "Keep your workspace clutter-free. Heavyweight steel base with three magnetic collars to secure USB-C, Lightning, and power cables.",
        specs: ["Included Collars: 3 Magnetic Clips", "Base: Weighted Non-Marking Silicone", "Finish: Matte Black"]
    }
];

// Initialize on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge();
    setupQuickAddButtons();

    // Check if on Product Details Page
    const productTitle = document.getElementById("product-title");
    if (productTitle) {
        setupProductDetailsPage();
    }

    // Check if on Cart Page
    const cartItemsContainer = document.getElementById("cart-items");
    if (cartItemsContainer) {
        renderCartPage();
    }
});

// Get Cart from localStorage
function getCart() {
    return JSON.parse(localStorage.getItem("curated_cart")) || [];
}

// Save Cart to localStorage
function saveCart(cart) {
    localStorage.setItem("curated_cart", JSON.stringify(cart));
    updateCartBadge();
}

// Update Nav Cart Badge Across All Pages
function updateCartBadge() {
    const cart = getCart();
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById("cart-count");
    if (badge) {
        badge.textContent = totalCount;
        badge.classList.add("badge-pop");
        setTimeout(() => badge.classList.remove("badge-pop"), 200);
    }
}

// Quick Add Handler for Cards
function setupQuickAddButtons() {
    const quickAddBtns = document.querySelectorAll(".quick-add");
    quickAddBtns.forEach(btn => {
        btn.onclick = () => {
            const id = btn.getAttribute("data-id");
            const name = btn.getAttribute("data-name");
            const price = parseFloat(btn.getAttribute("data-price"));

            addItemToCart(id, name, price, 1);
            showToast(`Added ${name} to cart`);
        };
    });
}

// Core Cart Item Append Logic
function addItemToCart(id, name, price, quantity) {
    let cart = getCart();
    const existingIndex = cart.findIndex(item => item.id === id);

    if (existingIndex > -1) {
        cart[existingIndex].quantity += quantity;
    } else {
        cart.push({ id, name, price, quantity });
    }

    saveCart(cart);
}

// Fixed Product Page Details & Quantity Controls
function setupProductDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get("id") || "mat-01";
    const activeProduct = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0];

    document.getElementById("product-title").textContent = activeProduct.name;
    document.getElementById("product-price").textContent = `$${activeProduct.price.toFixed(2)} NZD`;
    document.getElementById("product-desc").textContent = activeProduct.desc;
    document.getElementById("active-product-tag").textContent = `${activeProduct.name} Preview`;

    const specsList = document.querySelector(".specs-list");
    if (specsList) {
        specsList.innerHTML = activeProduct.specs.map(spec => `<li>${spec}</li>`).join("");
    }

    const qtyInput = document.getElementById("quantity");
    const minusBtn = document.getElementById("qty-minus");
    const plusBtn = document.getElementById("qty-plus");
    const subtotalPreview = document.getElementById("subtotal-preview");
    const addToCartBtn = document.getElementById("add-to-cart-btn");

    function updateSubtotal() {
        const qty = parseInt(qtyInput.value, 10);
        const total = activeProduct.price * qty;
        subtotalPreview.textContent = `$${total.toFixed(2)} NZD`;
    }

    minusBtn.onclick = () => {
        let val = parseInt(qtyInput.value, 10);
        if (val > 1) {
            qtyInput.value = val - 1;
            updateSubtotal();
        }
    };

    plusBtn.onclick = () => {
        let val = parseInt(qtyInput.value, 10);
        qtyInput.value = val + 1;
        updateSubtotal();
    };

    addToCartBtn.onclick = () => {
        const qty = parseInt(qtyInput.value, 10);
        addItemToCart(activeProduct.id, activeProduct.name, activeProduct.price, qty);
        showToast(`Added ${qty} x ${activeProduct.name} to cart`);
    };

    // Gallery Preview Switcher
    const thumbs = document.querySelectorAll(".thumb-btn");
    thumbs.forEach(thumb => {
        thumb.onclick = () => {
            thumbs.forEach(t => t.classList.remove("active"));
            thumb.classList.add("active");
            const viewText = thumb.getAttribute("data-view");
            document.getElementById("active-product-tag").textContent = `${activeProduct.name} (${viewText})`;
        };
    });
}

// Toast Notification Trigger
function showToast(message) {
    const toast = document.getElementById("toast");
    if (toast) {
        toast.textContent = message;
        toast.classList.add("show");
        setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
    }
}

// Render Cart Page Items & Subtotals
function renderCartPage() {
    const cart = getCart();
    const cartWrapper = document.getElementById("cart-wrapper");
    const emptyMsg = document.getElementById("empty-cart-msg");
    const cartItemsContainer = document.getElementById("cart-items");
    const totalPriceEl = document.getElementById("cart-total-price");

    if (!cartItemsContainer) return;

    // Clear existing DOM table rows first so nothing lingers
    cartItemsContainer.innerHTML = "";

    // Show empty message if cart contains 0 items
    if (!cart || cart.length === 0) {
        if (cartWrapper) cartWrapper.classList.add("hidden");
        if (emptyMsg) emptyMsg.classList.remove("hidden");
        return;
    }

    if (cartWrapper) cartWrapper.classList.remove("hidden");
    if (emptyMsg) emptyMsg.classList.add("hidden");

    let grandTotal = 0;

    cart.forEach((item, index) => {
        const itemPrice = parseFloat(item.price);
        const subtotal = itemPrice * item.quantity;
        grandTotal += subtotal;

        const row = document.createElement("tr");
        row.innerHTML = `
            <td class="col-product"><strong>${item.name}</strong></td>
            <td class="col-price">$${itemPrice.toFixed(2)} NZD</td>
            <td class="col-qty">${item.quantity}</td>
            <td class="col-subtotal">$${subtotal.toFixed(2)} NZD</td>
            <td class="col-action"><button class="btn secondary-btn remove-btn" onclick="removeItem(${index})">Remove</button></td>
        `;
        cartItemsContainer.appendChild(row);
    });

    if (totalPriceEl) {
        totalPriceEl.textContent = `$${grandTotal.toFixed(2)} NZD`;
    }

    const clearBtn = document.getElementById("clear-cart-btn");
    if (clearBtn) {
        clearBtn.onclick = () => {
            localStorage.removeItem("curated_cart");
            updateCartBadge();
            renderCartPage();
        };
    }

    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) {
        checkoutBtn.onclick = () => {
            alert("Order placed successfully! Thank you for testing.");
            localStorage.removeItem("curated_cart");
            updateCartBadge();
            renderCartPage();
        };
    }
}

// Remove Individual Item
function removeItem(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCartPage();
}

