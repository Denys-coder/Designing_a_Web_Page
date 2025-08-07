// APP.JS - Main application logic

// Product data
const products = [
    {id: 1, name: "iPhone 15 Pro", price: 999, rating: 4.8, category: "smartphones", emoji: "📱"},
    {id: 2, name: "Samsung Galaxy S24", price: 849, rating: 4.7, category: "smartphones", emoji: "📱"},
    {id: 3, name: "MacBook Air M3", price: 1199, rating: 4.9, category: "laptops", emoji: "💻"},
    {id: 4, name: "Dell XPS 13", price: 999, rating: 4.6, category: "laptops", emoji: "💻"},
    {id: 5, name: "iPad Pro", price: 799, rating: 4.8, category: "tablets", emoji: "📟"},
    {id: 6, name: "Surface Pro 9", price: 1099, rating: 4.5, category: "tablets", emoji: "📟"},
    {id: 7, name: "AirPods Pro", price: 249, rating: 4.7, category: "accessories", emoji: "🎧"},
    {id: 8, name: "Magic Mouse", price: 79, rating: 4.3, category: "accessories", emoji: "🖱️"},
    {id: 9, name: "Google Pixel 8", price: 699, rating: 4.6, category: "smartphones", emoji: "📱"},
    {id: 10, name: "ThinkPad X1 Carbon", price: 1399, rating: 4.7, category: "laptops", emoji: "💻"},
    {id: 11, name: "iPad Air", price: 599, rating: 4.6, category: "tablets", emoji: "📟"},
    {id: 12, name: "Logitech MX Master 3", price: 99, rating: 4.8, category: "accessories", emoji: "🖱️"}
];

// Application state
class CatalogueApp {
    constructor() {
        this.cart = [];
        this.filteredProducts = [...products];
        this.initializeElements();
        this.setupEventListeners();
        this.renderProducts();
    }

    // Initialize DOM elements
    initializeElements() {
        this.productsGrid = document.getElementById('productsGrid');
        this.searchInput = document.getElementById('searchInput');
        this.sortSelect = document.getElementById('sortSelect');
        this.cartCount = document.getElementById('cartCount');
        this.cartTotal = document.getElementById('cartTotal');
        this.noResults = document.getElementById('noResults');
        this.categoryInputs = document.querySelectorAll('input[name="category"]');
    }

    // Setup event listeners
    setupEventListeners() {
        // Search functionality
        this.searchInput.addEventListener('input', () => this.handleSearch());

        // Category filtering
        this.categoryInputs.forEach(input => {
            input.addEventListener('change', () => this.handleFilter());
        });

        // Sorting
        this.sortSelect.addEventListener('change', () => this.handleSort());
    }

    // Search handler
    handleSearch() {
        const searchTerm = this.searchInput.value.toLowerCase();
        this.filteredProducts = products.filter(product =>
            product.name.toLowerCase().includes(searchTerm)
        );
        this.applyCurrentFilters();
    }

    // Filter handler
    handleFilter() {
        const selectedCategory = document.querySelector('input[name="category"]:checked').value;

        let filtered = products;
        if (this.searchInput.value) {
            const searchTerm = this.searchInput.value.toLowerCase();
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchTerm)
            );
        }

        if (selectedCategory !== 'all') {
            filtered = filtered.filter(product => product.category === selectedCategory);
        }

        this.filteredProducts = filtered;
        this.handleSort();
    }

    // Apply current filters and search
    applyCurrentFilters() {
        const selectedCategory = document.querySelector('input[name="category"]:checked').value;

        if (selectedCategory !== 'all') {
            this.filteredProducts = this.filteredProducts.filter(product => product.category === selectedCategory);
        }

        this.handleSort();
    }

    // Sort handler
    handleSort() {
        const sortValue = this.sortSelect.value;

        this.filteredProducts.sort((a, b) => {
            switch (sortValue) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'price-low':
                    return a.price - b.price;
                case 'price-high':
                    return b.price - a.price;
                case 'rating':
                    return b.rating - a.rating;
                default:
                    return 0;
            }
        });

        this.renderProducts();
    }

    // Render products
    renderProducts() {
        if (this.filteredProducts.length === 0) {
            this.productsGrid.style.display = 'none';
            this.noResults.style.display = 'block';
            return;
        }

        this.productsGrid.style.display = 'grid';
        this.noResults.style.display = 'none';

        this.productsGrid.innerHTML = this.filteredProducts.map(product => `
                    <article class="product-card" data-product-id="${product.id}">
                        <div class="product-image">${product.emoji}</div>
                        <h3 class="product-name">${product.name}</h3>
                        <div class="product-price">$${product.price}</div>
                        <div class="product-rating">
                            <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}</span>
                            <span>${product.rating}</span>
                        </div>
                        <div class="product-actions">
                            <div class="quantity-selector">
                                <button class="quantity-btn" onclick="app.changeQuantity(${product.id}, -1)" aria-label="Decrease quantity">−</button>
                                <input type="number" class="quantity-input" id="qty-${product.id}" value="1" min="1" max="10" readonly>
                                <button class="quantity-btn" onclick="app.changeQuantity(${product.id}, 1)" aria-label="Increase quantity">+</button>
                            </div>
                            <button class="add-to-cart-btn" onclick="app.addToCart(${product.id})">Add to Cart</button>
                        </div>
                    </article>
                `).join('');
    }

    // Change quantity
    changeQuantity(productId, change) {
        const qtyInput = document.getElementById(`qty-${productId}`);
        let currentQty = parseInt(qtyInput.value);
        let newQty = currentQty + change;

        if (newQty >= 1 && newQty <= 10) {
            qtyInput.value = newQty;
        }
    }

    // Add to cart
    addToCart(productId) {
        const product = products.find(p => p.id === productId);
        const quantity = parseInt(document.getElementById(`qty-${productId}`).value);

        const existingItem = this.cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                id: productId,
                name: product.name,
                price: product.price,
                quantity: quantity
            });
        }

        this.updateCartDisplay();

        // Reset quantity to 1
        document.getElementById(`qty-${productId}`).value = 1;

        // Visual feedback
        const button = event.target;
        const originalText = button.textContent;
        button.textContent = 'Added!';
        button.style.background = '#28a745';

        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 1000);
    }

    // Update cart display
    updateCartDisplay() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        this.cartCount.textContent = totalItems;
        this.cartTotal.textContent = `$${totalPrice.toFixed(2)}`;
    }
}

// Initialize application when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', function () {
    app = new CatalogueApp();
});

// Utility functions for backwards compatibility
function changeQuantity(productId, change) {
    if (app) app.changeQuantity(productId, change);
}

function addToCart(productId) {
    if (app) app.addToCart(productId);
}