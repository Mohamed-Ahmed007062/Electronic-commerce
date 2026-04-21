class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('ecommerce_cart')) || [];
        this.updateBadge();
    }

    save() {
        localStorage.setItem('ecommerce_cart', JSON.stringify(this.items));
        this.updateBadge();
    }

    add(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ ...product, quantity });
        }
        this.save();
        this.showToast("Product added to cart!");
    }

    remove(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.save();
        if (window.location.pathname.includes('cart.html')) {
            renderCart();
        }
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.save();
            if (window.location.pathname.includes('cart.html')) {
                renderCart();
            }
        }
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    updateBadge() {
        const badge = document.getElementById('cart-badge');
        if (badge) {
            badge.innerText = this.getTotalItems();
        }
    }

    clear() {
        this.items = [];
        this.save();
    }

    showToast(message) {
        const toast = document.createElement('div');
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.right = '20px';
        toast.style.background = 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))';
        toast.style.color = '#fff';
        toast.style.padding = '1rem 2rem';
        toast.style.borderRadius = '8px';
        toast.style.boxShadow = '0 10px 20px rgba(0,0,0,0.3)';
        toast.style.zIndex = '1000';
        toast.style.animation = 'fadein 0.5s, fadeout 0.5s 2.5s';
        toast.innerText = message;
        document.body.appendChild(toast);
        
        let style = document.getElementById('toast-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'toast-style';
            style.innerHTML = `
                @keyframes fadein { from { bottom: 0; opacity: 0; } to { bottom: 20px; opacity: 1; } }
                @keyframes fadeout { from { bottom: 20px; opacity: 1; } to { bottom: 0; opacity: 0; } }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => toast.remove(), 3000);
    }
}

const cart = new Cart();

const formatPrice = (price) => `$${price.toFixed(2)}`;

document.addEventListener('DOMContentLoaded', () => {
    cart.updateBadge();
    const path = window.location.pathname;

    if (path.includes('products.html') || path.endsWith('/') || path.includes('index.html')) {
        renderProductsGrid();
    }
    
    if (path.includes('product-details.html')) {
        renderProductDetails();
    }

    if (path.includes('cart.html')) {
        renderCart();
    }

    if (path.includes('checkout.html')) {
        setupCheckout();
    }
});

function renderProductsGrid() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const isHome = window.location.pathname.endsWith('/') || window.location.pathname.includes('index.html');
    const displayProducts = isHome ? products.slice(0, 3) : products;

    grid.innerHTML = displayProducts.map(p => `
        <div class="product-card glass">
            <img src="${p.image}" alt="${p.name}" class="product-img">
            <div class="product-info">
                <h3 class="product-title">${p.name}</h3>
                <p class="product-price">${formatPrice(p.price)}</p>
                <div style="display: flex; gap: 10px; margin-top: auto;">
                    <a href="product-details.html?id=${p.id}" class="btn btn-outline" style="flex: 1;">Details</a>
                    <button onclick='cart.add(${JSON.stringify(p).replace(/'/g, "&apos;")})' class="btn btn-primary" style="flex: 1;">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderProductDetails() {
    const container = document.getElementById('product-details');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const id = parseInt(urlParams.get('id'));
    const product = products.find(p => p.id === id);

    if (!product) {
        container.innerHTML = '<h2>Product not found</h2>';
        return;
    }

    container.innerHTML = `
        <div class="details-image-wrapper">
            <img src="${product.image}" alt="${product.name}" class="details-image glass">
        </div>
        <div class="details-info">
            <h1 class="details-title">${product.name}</h1>
            <div class="details-price">${formatPrice(product.price)}</div>
            <p class="details-description">${product.description}</p>
            <div style="display: flex; gap: 20px; align-items: center; margin-bottom: 2rem; flex-wrap: wrap;">
                <div class="quantity-controls glass" style="padding: 0.5rem; border: 1px solid var(--border-color); border-radius: 8px; display: flex; align-items: center; gap: 0.5rem; background: var(--bg-dark);">
                    <button onclick="changeQty(-1)" class="qty-btn" style="width: 35px; height: 35px; font-size: 1.2rem; display: flex; justify-content: center; align-items: center;">-</button>
                    <input type="number" id="qty" value="1" min="1" readonly style="background: transparent; border: none; color: white; width: 40px; text-align: center; font-size: 1.1rem; font-weight: bold; outline: none; -moz-appearance: textfield;">
                    <button onclick="changeQty(1)" class="qty-btn" style="width: 35px; height: 35px; font-size: 1.2rem; display: flex; justify-content: center; align-items: center;">+</button>
                </div>
                <button onclick='addToCartFromDetails(${JSON.stringify(product).replace(/'/g, "&apos;")})' class="btn btn-primary" style="padding: 1rem 3rem; font-size: 1.1rem; height: 53px;">Add to Cart</button>
            </div>
        </div>
    `;
}

window.addToCartFromDetails = function(product) {
    const qty = parseInt(document.getElementById('qty').value) || 1;
    cart.add(product, qty);
}

window.changeQty = function(change) {
    const input = document.getElementById('qty');
    if (!input) return;
    let current = parseInt(input.value) || 1;
    let newValue = current + change;
    if (newValue >= 1) {
        input.value = newValue;
    }
}

function renderCart() {
    const itemsContainer = document.getElementById('cart-items');
    const summaryContainer = document.getElementById('cart-summary-total');
    if (!itemsContainer || !summaryContainer) return;

    if (cart.items.length === 0) {
        itemsContainer.innerHTML = '<p style="color: var(--text-secondary); font-size: 1.2rem;">Your cart is empty.</p>';
        summaryContainer.innerHTML = formatPrice(0);
        return;
    }

    itemsContainer.innerHTML = cart.items.map(item => `
        <div class="cart-item glass">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <h3 class="cart-item-title">${item.name}</h3>
                <p class="cart-item-price">${formatPrice(item.price)}</p>
            </div>
            <div class="quantity-controls">
                <button onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})" class="qty-btn">-</button>
                <span>${item.quantity}</span>
                <button onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})" class="qty-btn">+</button>
            </div>
            <div style="font-weight: bold; margin: 0 1rem;">${formatPrice(item.price * item.quantity)}</div>
            <button onclick="cart.remove(${item.id})" class="remove-btn">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
        </div>
    `).join('');

    summaryContainer.innerHTML = formatPrice(cart.getTotal());
}

function setupCheckout() {
    const form = document.getElementById('checkout-form');
    if (!form) return;

    const totalDisplay = document.getElementById('checkout-total');
    if (totalDisplay) {
        totalDisplay.innerText = formatPrice(cart.getTotal());
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (cart.items.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        const btn = form.querySelector('button');
        const originalText = btn.innerText;
        btn.innerText = "Processing...";
        btn.disabled = true;

        setTimeout(() => {
            alert("Payment successful! Thank you for your purchase.");
            cart.clear();
            window.location.href = "index.html";
        }, 2000);
    });
}
