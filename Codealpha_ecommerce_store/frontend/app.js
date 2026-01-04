const API_URL = 'http://localhost:3000/api';
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// UI Components
const productGrid = document.getElementById('product-grid');
const cartCount = document.getElementById('cart-count');
const authLink = document.getElementById('auth-link');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    checkAuth();
    if (productGrid) fetchProducts();
});

function checkAuth() {
    const username = localStorage.getItem('username');
    if (username) {
        authLink.innerText = `Hi, ${username}`;
        authLink.href = '#';
        authLink.onclick = (e) => {
            e.preventDefault();
            logout();
        };
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.reload();
}

async function fetchProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        renderProducts(products);
    } catch (err) {
        console.error('Error fetching products:', err);
        productGrid.innerHTML = '<p>Failed to load products. Please try again later.</p>';
    }
}

function renderProducts(products) {
    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <a href="product.html?id=${product.id}">
                <img src="${product.image_url}" alt="${product.name}" class="product-image">
            </a>
            <div class="product-info">
                <a href="product.html?id=${product.id}">
                    <h3 class="product-name">${product.name}</h3>
                </a>
                <p class="product-desc">${product.description}</p>
                <div class="product-footer">
                    <span class="product-price">Rs.${product.price.toFixed(2)}</span>
                    <button class="btn-add" onclick="addToCart(${product.id}, '${product.name}', ${product.price}, '${product.image_url}')">
                        <i class="fas fa-cart-plus"></i> Add
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function addToCart(id, name, price, imageUrl) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id, name, price, imageUrl, quantity: 1 });
    }
    saveCart();
    updateCartCount();

    // Simple feedback
    const btn = event.currentTarget;
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Added';
    btn.style.background = '#10b981';
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
    }, 1000);
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) cartCount.innerText = count;
}
