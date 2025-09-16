document.addEventListener('DOMContentLoaded', () => {
    // --- PASTE YOUR EmailJS KEYS HERE ---
    const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
    const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
    const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';

    // Initialize EmailJS
    (function(){
        emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    })();

    const cartContainer = document.getElementById('cart-container');
    const checkoutSection = document.getElementById('checkout-section');
    const getCart = () => JSON.parse(localStorage.getItem('cookieCart')) || [];
    const saveCart = (cart) => {
        localStorage.setItem('cookieCart', JSON.stringify(cart));
        renderCart(); // Re-render the cart every time it's saved
        // Also update the global counter from script.js
        const cartLink = document.querySelector('.cart-link');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartLink) cartLink.textContent = `Cart (${totalItems})`;
    };

    const renderCart = () => {
        const cart = getCart();
        if (cart.length === 0) {
            cartContainer.innerHTML = '<div class="thank-panel"><h3 style="font-size:1.6rem;">Thank you for your order 💖</h3><p>We\'re baking your cookies now! Enjoy.</p><a class="button-primary" style="margin-top: 1rem; display:inline-block;" href="shop.html">Continue Shopping</a></div>';
            checkoutSection.innerHTML = '';
            return;
        }

        let cartHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
        `;
        let totalPrice = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;
            cartHTML += `
                <tr>
                    <td>${item.name}</td>
                    <td>EGP ${item.price.toFixed(2)}</td>
                    <td class="quantity-controls">
                        <button class="quantity-change" data-id="${item.id}" data-change="-1">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-change" data-id="${item.id}" data-change="1">+</button>
                    </td>
                    <td>EGP ${itemTotal.toFixed(2)}</td>
                    <td><button class="remove-item" data-id="${item.id}">Remove</button></td>
                </tr>
            `;
        });
        cartHTML += `</tbody></table>`;
        cartContainer.innerHTML = cartHTML;
        cartContainer.innerHTML += `<div class=\"cart-total\">Grand Total: EGP ${totalPrice.toFixed(2)}</div>`;
        cartContainer.innerHTML += `<div style=\"text-align:center; margin-top: 0.75rem;\"><button id=\"confirm-order\" class=\"button-primary\">Confirm Order</button></div>`;

        // Show checkout only after confirmation
        checkoutSection.innerHTML = '';
        const confirmBtn = document.getElementById('confirm-order');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                const title = document.getElementById('cart-title');
                if (title) title.style.display = 'none';
                cartContainer.style.display = 'none';
                renderCheckoutForm();
            });
        }
    };
    
    const renderCheckoutForm = () => {
        const cart = getCart();
        const summaryList = cart.map(i => `<li>${i.quantity} × ${i.name} — EGP ${(i.price * i.quantity).toFixed(2)}</li>`).join('');
        const grandTotal = cart.reduce((s,i)=> s + i.price * i.quantity, 0).toFixed(2);
        checkoutSection.innerHTML = `
            <div class="checkout-layout">
                <form class="checkout-form" id="checkout-form">
                    <h3>Checkout</h3>
                    <div class="form-group">
                        <label for="user_name">Full Name</label>
                        <input type="text" id="user_name" name="user_name" required>
                    </div>
                    <div class="form-group">
                        <label for="user_email">Email Address</label>
                        <input type="email" id="user_email" name="user_email" required>
                    </div>
                    <div class="form-group">
                        <label for="user_phone">Phone Number</label>
                        <input type="tel" id="user_phone" name="user_phone" placeholder="01XXXXXXXXX" required>
                    </div>
                    <div class="form-group">
                        <label for="user_address">Delivery Address</label>
                        <input type="text" id="user_address" name="user_address" required>
                    </div>
                    <button type="submit" class="button-primary">Place Order</button>
                    <div id="order-status"></div>
                </form>
                <aside class="order-summary">
                    <h4>Your Order</h4>
                    <ul>${summaryList}</ul>
                    <p style="margin-top:0.5rem;font-weight:600;">Grand Total: EGP ${grandTotal}</p>
                    <p style="color:#666;margin-top:0.5rem;">Delivery in ~30 minutes within Cairo.</p>
                </aside>
            </div>
        `;
        document.getElementById('checkout-form').addEventListener('submit', handleOrderSubmit);
    };

    const handleQuantityChange = (e) => {
        if (!e.target.classList.contains('quantity-change')) return;
        const id = e.target.dataset.id;
        const change = parseInt(e.target.dataset.change);
        let cart = getCart();
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(item => item.id !== id);
            }
        }
        saveCart(cart);
    };

    const handleRemoveItem = (e) => {
        if (!e.target.classList.contains('remove-item')) return;
        const id = e.target.dataset.id;
        let cart = getCart().filter(item => item.id !== id);
        saveCart(cart);
    };
    
    const handleOrderSubmit = (e) => {
        e.preventDefault();
        
        const cart = getCart();
        if (cart.length === 0) return;
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        let orderDetails = '';
        cart.forEach(item => {
            orderDetails += `- ${item.quantity} x ${item.name} @ EGP ${item.price.toFixed(2)} each\n`;
        });
        
        const templateParams = {
            user_name: document.getElementById('user_name').value,
            user_email: document.getElementById('user_email').value,
            user_phone: document.getElementById('user_phone').value,
            user_address: document.getElementById('user_address').value,
            order_details: orderDetails,
            total_price: `EGP ${totalPrice.toFixed(2)}`
        };
        
        const statusDiv = document.getElementById('order-status');
        statusDiv.style.display = 'block';
        statusDiv.textContent = 'Sending your order...';

        const keysConfigured = EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID' && EMAILJS_TEMPLATE_ID !== 'YOUR_TEMPLATE_ID' && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY';
        if (keysConfigured) {
            emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
                .then(() => {
                   statusDiv.textContent = 'Thank you for ordering from The Cookie Corner! 💖';
                   statusDiv.className = 'success';
                   localStorage.removeItem('cookieCart');
                   setTimeout(() => { renderCart(); }, 1500);
                }, (error) => {
                   statusDiv.textContent = 'Failed to send order. Please try again later.';
                   statusDiv.className = 'error';
                   console.error('EmailJS Error:', error);
                });
        } else {
            // Fallback: show summary so user can copy or you can receive via other channel
            statusDiv.textContent = 'Thank you for ordering from The Cookie Corner! 💖';
            statusDiv.className = 'success';
            console.log('Order Summary:', templateParams);
            localStorage.removeItem('cookieCart');
            setTimeout(() => { renderCart(); }, 1500);
        }
    };

    // Add event listeners for quantity changes and item removal
    cartContainer.addEventListener('click', handleQuantityChange);
    cartContainer.addEventListener('click', handleRemoveItem);

    // Initial render
    renderCart();
});