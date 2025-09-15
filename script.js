// Sample product data 
const products = [
    { id: 0, name: 'Bottle Mockups', price: 99.99, image: '/images/Shop-1.jpg' },
    { id: 1, name: 'Premium Skincare', price: 99.99, image: '/images/Shop-2.jpg' },
    { id: 2, name: 'Handbag Collection', price: 99.99, image: '/images/Shop-3.jpg' },
    { id: 3, name: 'Fashion Essentials', price: 99.99, image: '/images/Shop-4.jpg' }
];

document.addEventListener('DOMContentLoaded', function() {
    
    const searchInput = document.querySelector('.search-input');
    const searchResults = document.querySelector('.search-results');
    const cartIcon = document.querySelector('.cart-icon');
    const cartCount = document.querySelector('.cart-count');
    const cartDropdown = document.querySelector('.cart-dropdown');
    
    // Initialize cart 
    let cartItems = [];
    
    // Search Products 
    if (searchInput && searchResults) {
        searchInput.addEventListener('input', function() {
            const query = searchInput.value.toLowerCase();
            searchResults.innerHTML = '';
            
            if (query) {
                const filteredProducts = products.filter(p => p.name.toLowerCase().includes(query));
                
                if (filteredProducts.length > 0) {
                    filteredProducts.forEach(product => {
                        const div = document.createElement('div');
                        div.className = 'search-result-item';
                        div.innerHTML = `<img src="${product.image}" alt="${product.name}"><span>${product.name}</span>`;
                        div.onclick = () => {
                            searchInput.value = '';
                            searchResults.style.display = 'none';
                        };
                        searchResults.appendChild(div);
                    });
                    searchResults.style.display = 'block';
                } else {
                    searchResults.innerHTML = '<div class="search-result-item">No products found</div>';
                    searchResults.style.display = 'block';
                }
            } else {
                searchResults.style.display = 'none';
            }
        });
        
        // Close search results when clicking outside
        document.addEventListener('click', function(e) {
            if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.style.display = 'none';
            }
        });
    }
    
    // Add to Cart - Global function
    window.addToCart = function(productId) {
        const product = products.find(p => p.id === productId);
        
        if (product) {
            // Check if product already exists in cart
            const existingItem = cartItems.find(item => item.id === productId);
            
            if (existingItem) {
                // If product exists, then increase quantity
                existingItem.quantity = (existingItem.quantity || 1) + 1;
            } else {
                // If not, then add new item with quantity 1
                cartItems.push({...product, quantity: 1});
            }
            
            // Update cart UI
            updateCart();
            
            // Show notification
            showNotification(`${product.name} added to cart!`);
            
            // Show cart dropdown
            showCartDropdown();
        }
    };

    // Remove from Cart - Global function
    window.removeFromCart = function(productId) {
        // Find the product to be removed
        const removedProduct = cartItems.find(item => item.id === productId);
        
        // Remove the product from cart array
        cartItems = cartItems.filter(item => item.id !== productId);
        
        // Update cart UI without closing the dropdown
        updateCart();
        
        // Ensure cart stays visible
        showCartDropdown();
        
        // Show notification
        if (removedProduct) {
            showNotification(`${removedProduct.name} removed from cart`);
        }
    };

    // Increase product quantity - Global function
    window.increaseQuantity = function(productId) {
        const item = cartItems.find(item => item.id === productId);
        
        if (item) {
            item.quantity = (item.quantity || 1) + 1;
            updateCart();
        }
    };

    // Decrease product quantity - Global function
    window.decreaseQuantity = function(productId) {
        const item = cartItems.find(item => item.id === productId);
        
        if (item) {
            if (item.quantity > 1) {
                item.quantity -= 1;
                updateCart();
            } else {
                // If quantity is 1, remove item
                removeFromCart(productId);
            }
        }
    };
    
    // Update Cart UI
    function updateCart() {
        // Update cart count badge
        if (cartCount) {
            const totalItems = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        
        // Update cart dropdown content
        if (cartDropdown) {
            if (cartItems.length > 0) {
                let cartHTML = '<div class="cart-items-container">';
            
                
                
                // Generate HTML for each cart item
                cartItems.forEach(item => {
                    const quantity = item.quantity || 1;
                    const itemTotal = (item.price * quantity).toFixed(2);
                    
                    cartHTML += `
                        <div class="cart-item" data-id="${item.id}">
                            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                            <div class="cart-item-details">
                                <h4 class="cart-item-name">${item.name}</h4>
                                <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                                <div class="quantity-controls">
                                    <button class="decrease-btn" onclick="decreaseQuantity(${item.id})">-</button>
                                    <span class="quantity">${quantity}</span>
                                    <button class="increase-btn" onclick="increaseQuantity(${item.id})">+</button>
                                </div>
                                <p class="item-total">Item Total: $${itemTotal}</p>
                            </div>
                            <button class="remove-btn" onclick="removeFromCart(${item.id})">
                                <span class="remove-icon">Remove</span>
                            </button>
                        </div>
                    `;
                });
                
                cartHTML += '</div>';
                
                // Calculate cart total
                const total = cartItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0).toFixed(2);
                
                // Add cart footer with total and checkout button
                cartHTML += `
                    <div class="cart-footer">
                        <div class="cart-total">Total: <span>$${total}</span></div>
                        <button class="checkout-btn" onclick="checkout()">Proceed to Checkout</button>
                    </div>
                `;
                
                cartDropdown.innerHTML = cartHTML;
            } else {
                // Show empty cart message without hiding dropdown
                cartDropdown.innerHTML = `
                    <div class="empty-cart">
                        
                        <p>Your cart is empty</p>
                        
                    </div>
                `;
            }
        }
    }

    // Checkout function - Global
    window.checkout = function() {
        if (cartItems.length === 0) {
            showNotification('Your cart is empty');
            return;
        }
        
        alert('Proceeding to checkout with ' + cartItems.length + ' items');
        cartItems = [];
        
        updateCart();
        hideCartDropdown();
    };
    
    // Show notification helper
    function showNotification(message) {
        // Remove any existing notification
        const existingNotification = document.querySelector('.cart-notification');
        if (existingNotification) {
            document.body.removeChild(existingNotification);
        }
        
        // Create and show new notification
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Apply animation
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Remove after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Show cart dropdown helper
    function showCartDropdown() {
        if (cartDropdown) {
            cartDropdown.style.display = 'block';
        }
    }
    
    // Hide cart dropdown helper - Global
    window.hideCartDropdown = function() {
        if (cartDropdown) {
            cartDropdown.style.display = 'none';
        }
    };
    
    // Toggle Cart Dropdown on cart icon click
    if (cartIcon) {
        cartIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            if (cartDropdown.style.display === 'block') {
                hideCartDropdown();
            } else {
                showCartDropdown();
            }
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (cartIcon && cartDropdown && !cartIcon.contains(e.target) && !cartDropdown.contains(e.target)) {
            hideCartDropdown();
        }
    });
    
    // Prevent clicks inside dropdown from closing it
    if (cartDropdown) {
        cartDropdown.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }


    

    // Initialize cart on page load
    updateCart();
});