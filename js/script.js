document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('header nav');
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            nav.classList.toggle('open');
        });
    }
    // --- CART LOGIC ---
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    const cartLink = document.querySelector('.cart-link');

    // Function to get the cart from localStorage
    const getCart = () => {
        return JSON.parse(localStorage.getItem('cookieCart')) || [];
    };

    // Function to save the cart to localStorage
    const saveCart = (cart) => {
        localStorage.setItem('cookieCart', JSON.stringify(cart));
        updateCartCounter();
    };

    // Function to update the cart counter in the header
    const updateCartCounter = () => {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartLink) {
            cartLink.textContent = `Cart (${totalItems})`;
        }
    };

    const showToast = (message) => {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 250);
        }, 2000);
    };

    // Add event listeners to "Add to Cart" buttons
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            const name = e.currentTarget.dataset.name;
            const price = parseFloat(e.currentTarget.dataset.price);

            const cart = getCart();
            const existingItem = cart.find(item => item.id === id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, name, price, quantity: 1 });
            }

            saveCart(cart);
            showToast(`${name} added to your cart 🛒`);
        });
    });

    // Contact form simple handler
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const contactStatus = document.getElementById('contact-status');
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact_name').value.trim();
            const email = document.getElementById('contact_email').value.trim();
            const message = document.getElementById('contact_message').value.trim();
            if (!name || !email || !message) return;
            if (contactStatus) {
                contactStatus.style.display = 'block';
                contactStatus.textContent = 'Sending your message...';
                contactStatus.className = '';
            }
            // If EmailJS keys exist on cart page config, try sending via emailjs as well
            if (window.emailjs && typeof emailjs.send === 'function') {
                emailjs.send('default_service', 'template_default', { name, email, message })
                    .then(() => {
                        if (contactStatus) { contactStatus.textContent = 'Thanks! Your message has been sent.'; contactStatus.className = 'success'; }
                        contactForm.reset();
                    }).catch(() => {
                        if (contactStatus) { contactStatus.textContent = 'Could not send now. Please email us at hello@cookiecorner.com'; contactStatus.className = 'error'; }
                    });
            } else {
                // Mailto fallback
                window.location.href = `mailto:x@gmail.com?subject=Website%20Contact%20from%20${encodeURIComponent(name)}&body=${encodeURIComponent(message)}%0A%0AFrom:%20${encodeURIComponent(email)}`;
                if (contactStatus) { contactStatus.textContent = 'Opening your email app...'; contactStatus.className = 'success'; }
            }
        });
    }

    // Initialize cart counter on page load
    updateCartCounter();

    // --- Reveal on scroll ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // --- Simple slider ---
    const slider = document.querySelector('.hero-slider');
    if (slider) {
        const slidesContainer = slider.querySelector('.slides');
        const slides = slider.querySelectorAll('.slide');
        const prev = slider.querySelector('.prev');
        const next = slider.querySelector('.next');
        let index = 0;

        const goTo = (i) => {
            index = (i + slides.length) % slides.length;
            slidesContainer.style.transform = `translateX(-${index * 100}%)`;
        };

        prev.addEventListener('click', () => goTo(index - 1));
        next.addEventListener('click', () => goTo(index + 1));

        // Auto-advance
        setInterval(() => goTo(index + 1), 4000);
    }

    // --- Shop search filter ---
    const searchInput = document.getElementById('shop-search');
    if (searchInput) {
        const cards = Array.from(document.querySelectorAll('.product-grid .product-card'));
        
        // Add focus and blur effects to search input
        searchInput.addEventListener('focus', () => {
            searchInput.style.borderColor = 'var(--primary-color)';
            searchInput.style.background = 'white';
            searchInput.style.boxShadow = '0 0 0 3px rgba(248, 200, 220, 0.2)';
        });
        
        searchInput.addEventListener('blur', () => {
            searchInput.style.borderColor = '#e9ecef';
            searchInput.style.background = '#fafafa';
            searchInput.style.boxShadow = 'none';
        });
        
        searchInput.addEventListener('input', () => {
            const q = searchInput.value.toLowerCase().trim();
            let visibleCount = 0;
            
            cards.forEach((card, index) => {
                const name = card.querySelector('h3')?.textContent.toLowerCase() || '';
                const ing = card.querySelector('.ingredients')?.textContent.toLowerCase() || '';
                const shouldShow = q === '' || name.includes(q) || ing.includes(q);
                
                if (shouldShow) {
                    card.style.display = '';
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    visibleCount++;
                    
                    // Stagger the animation
                    setTimeout(() => {
                        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, index * 50);
                } else {
                    card.style.display = 'none';
                }
            });
            
            // Show "no results" message if needed
            let noResultsMsg = document.querySelector('.no-results');
            if (visibleCount === 0 && q !== '') {
                if (!noResultsMsg) {
                    noResultsMsg = document.createElement('div');
                    noResultsMsg.className = 'no-results';
                    noResultsMsg.style.textAlign = 'center';
                    noResultsMsg.style.padding = '2rem';
                    noResultsMsg.style.color = '#666';
                    noResultsMsg.style.fontSize = '1.1rem';
                    document.querySelector('.product-grid').appendChild(noResultsMsg);
                }
                noResultsMsg.textContent = `No cookies found for "${q}". Try searching for ingredients like "chocolate" or "oatmeal".`;
            } else if (noResultsMsg) {
                noResultsMsg.remove();
            }
        });
    }

    // --- Cookie Info Modal ---
    const cookieData = {
        'classic-chocolate': {
            name: 'Classic Chocolate Chip',
            calories: 150,
            carbs: 18,
            protein: 2,
            fat: 8,
            sugar: 12,
            ingredients: ['All-purpose flour', 'Butter', 'Brown sugar', 'White sugar', 'Eggs', 'Vanilla extract', 'Chocolate chips', 'Baking soda', 'Salt']
        },
        'double-chocolate': {
            name: 'Double Chocolate Fudge',
            calories: 180,
            carbs: 22,
            protein: 3,
            fat: 10,
            sugar: 16,
            ingredients: ['All-purpose flour', 'Cocoa powder', 'Dark chocolate', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'oatmeal-raisin': {
            name: 'Oatmeal Raisin Spice',
            calories: 140,
            carbs: 20,
            protein: 3,
            fat: 6,
            sugar: 10,
            ingredients: ['Rolled oats', 'All-purpose flour', 'Raisins', 'Butter', 'Brown sugar', 'Cinnamon', 'Nutmeg', 'Eggs', 'Vanilla extract', 'Baking soda']
        },
        'peanut-butter': {
            name: 'Peanut Butter',
            calories: 160,
            carbs: 16,
            protein: 4,
            fat: 9,
            sugar: 11,
            ingredients: ['All-purpose flour', 'Peanut butter', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'red-velvet': {
            name: 'Red Velvet',
            calories: 170,
            carbs: 19,
            protein: 2,
            fat: 9,
            sugar: 14,
            ingredients: ['All-purpose flour', 'Cocoa powder', 'Red food coloring', 'Butter', 'Sugar', 'Eggs', 'Vanilla extract', 'Buttermilk', 'Baking soda', 'Vinegar']
        },
        'lotus-biscoff': {
            name: 'Lotus Biscoff',
            calories: 165,
            carbs: 18,
            protein: 2,
            fat: 9,
            sugar: 13,
            ingredients: ['All-purpose flour', 'Lotus Biscoff spread', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'strawberry-red-velvet': {
            name: 'Strawberry Red Velvet',
            calories: 175,
            carbs: 20,
            protein: 2,
            fat: 9,
            sugar: 15,
            ingredients: ['All-purpose flour', 'Cocoa powder', 'Red food coloring', 'Strawberry bits', 'Butter', 'Sugar', 'Eggs', 'Vanilla extract', 'Buttermilk', 'Baking soda']
        },
        'cinnamon-oat': {
            name: 'Cinnamon Oat Crunch',
            calories: 145,
            carbs: 19,
            protein: 3,
            fat: 7,
            sugar: 9,
            ingredients: ['Rolled oats', 'All-purpose flour', 'Cinnamon', 'Brown sugar', 'Butter', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'chocolate-peanut': {
            name: 'Chocolate Peanut Swirl',
            calories: 185,
            carbs: 20,
            protein: 5,
            fat: 11,
            sugar: 14,
            ingredients: ['All-purpose flour', 'Peanut butter', 'Chocolate chunks', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'white-chocolate-macadamia': {
            name: 'White Chocolate Macadamia',
            calories: 175,
            carbs: 17,
            protein: 3,
            fat: 11,
            sugar: 12,
            ingredients: ['All-purpose flour', 'White chocolate chips', 'Macadamia nuts', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'salted-caramel': {
            name: 'Salted Caramel Chip',
            calories: 180,
            carbs: 19,
            protein: 2,
            fat: 10,
            sugar: 15,
            ingredients: ['All-purpose flour', 'Caramel chips', 'Sea salt', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'triple-chocolate': {
            name: 'Triple Chocolate Delight',
            calories: 195,
            carbs: 21,
            protein: 3,
            fat: 12,
            sugar: 17,
            ingredients: ['All-purpose flour', 'Dark chocolate', 'Milk chocolate', 'White chocolate', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Cocoa powder', 'Baking soda']
        },
        'cranberry-orange': {
            name: 'Cranberry Orange Bliss',
            calories: 155,
            carbs: 18,
            protein: 2,
            fat: 8,
            sugar: 11,
            ingredients: ['All-purpose flour', 'Dried cranberries', 'Orange zest', 'Butter', 'Sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'almond-joy': {
            name: 'Almond Joy Cookie',
            calories: 170,
            carbs: 17,
            protein: 3,
            fat: 10,
            sugar: 13,
            ingredients: ['All-purpose flour', 'Almonds', 'Coconut', 'Chocolate chips', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'lemon-zest': {
            name: 'Lemon Zest Sugar',
            calories: 145,
            carbs: 18,
            protein: 2,
            fat: 7,
            sugar: 10,
            ingredients: ['All-purpose flour', 'Lemon zest', 'Lemon juice', 'Sugar', 'Butter', 'Eggs', 'Vanilla extract', 'Baking soda', 'Salt']
        },
        'maple-walnut': {
            name: 'Maple Walnut Crunch',
            calories: 160,
            carbs: 17,
            protein: 3,
            fat: 9,
            sugar: 12,
            ingredients: ['All-purpose flour', 'Maple syrup', 'Walnuts', 'Butter', 'Brown sugar', 'Eggs', 'Vanilla extract', 'Cinnamon', 'Baking soda', 'Salt']
        }
    };

    // Add event listeners for info buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('info-btn')) {
            const cookieType = e.target.dataset.cookie;
            showCookieModal(cookieType);
        }
    });

    function showCookieModal(cookieType) {
        const modal = document.getElementById('cookie-modal');
        const modalName = document.getElementById('modal-cookie-name');
        const modalContent = document.getElementById('modal-content');
        
        const data = cookieData[cookieType];
        if (!data) return;
        
        modalName.textContent = data.name;
        modalContent.innerHTML = `
            <div class="nutrition-grid">
                <div class="nutrition-item">
                    <span class="nutrition-value">${data.calories}</span>
                    <span class="nutrition-label">Calories</span>
                </div>
                <div class="nutrition-item">
                    <span class="nutrition-value">${data.carbs}g</span>
                    <span class="nutrition-label">Carbs</span>
                </div>
                <div class="nutrition-item">
                    <span class="nutrition-value">${data.protein}g</span>
                    <span class="nutrition-label">Protein</span>
                </div>
                <div class="nutrition-item">
                    <span class="nutrition-value">${data.fat}g</span>
                    <span class="nutrition-label">Fat</span>
                </div>
                <div class="nutrition-item">
                    <span class="nutrition-value">${data.sugar}g</span>
                    <span class="nutrition-label">Sugar</span>
                </div>
            </div>
            <div class="ingredients-list">
                <h4>Ingredients</h4>
                <ul>
                    ${data.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
                </ul>
            </div>
        `;
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    function closeCookieModal() {
        const modal = document.getElementById('cookie-modal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Close modal when clicking outside
    document.getElementById('cookie-modal').addEventListener('click', (e) => {
        if (e.target.id === 'cookie-modal') {
            closeCookieModal();
        }
    });
});
;