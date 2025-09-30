document.addEventListener('DOMContentLoaded', () => {

    // === Dish Availability Feature ===
    const allDishNames = Array.from(document.querySelectorAll('.item-info h3')).map(h3 => {
        const text = h3.textContent.trim().replace(/ \(.*\)/, '');
        return text.toLowerCase();
    });
    
    const dishRequestTextarea = document.getElementById('dishRequestTextarea');
    const dishAvailabilityMessage = document.getElementById('dishAvailabilityMessage');

    if (dishRequestTextarea && dishAvailabilityMessage) {
        dishRequestTextarea.addEventListener('input', (event) => {
            const query = event.target.value.toLowerCase().trim();
            if (query.length > 2) {
                const isAvailable = allDishNames.some(dish => dish.includes(query));
                if (isAvailable) {
                    dishAvailabilityMessage.textContent = 'This dish is already available on our menu!';
                    dishAvailabilityMessage.style.display = 'block';
                } else {
                    dishAvailabilityMessage.style.display = 'none';
                }
            } else {
                dishAvailabilityMessage.style.display = 'none';
            }
        });
    }

    // === Shopping Cart Functionality ===
    const cart = {};
    const cartCountSpan = document.querySelector('.cart-icon-btn span');
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    const removeFromCartButtons = document.querySelectorAll('.remove-from-cart-btn');

    addToCartButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            const foodItem = event.target.closest('.food-item');
            const itemId = foodItem.dataset.id;
            
            if (cart[itemId]) {
                cart[itemId].quantity++;
            } else {
                cart[itemId] = {
                    name: foodItem.dataset.name,
                    price: parseFloat(foodItem.dataset.price),
                    quantity: 1
                };
            }
            
            updateItemQuantityUI(foodItem, cart[itemId].quantity);
            updateCartCount();
        });
    });

    removeFromCartButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            const foodItem = event.target.closest('.food-item');
            const itemId = foodItem.dataset.id;
            
            if (cart[itemId] && cart[itemId].quantity > 0) {
                cart[itemId].quantity--;
                updateItemQuantityUI(foodItem, cart[itemId].quantity);
                
                if (cart[itemId].quantity === 0) {
                    delete cart[itemId];
                    foodItem.classList.remove('in-cart');
                }
                updateCartCount();
            }
        });
    });

    function updateItemQuantityUI(foodItem, quantity) {
        foodItem.classList.add('in-cart');
        const quantitySpan = foodItem.querySelector('.quantity-control .quantity');
        if (quantitySpan) {
            quantitySpan.textContent = quantity;
        }
    }

    function updateCartCount() {
        let totalItems = 0;
        for (const itemId in cart) {
            totalItems += cart[itemId].quantity;
        }
        cartCountSpan.textContent = totalItems;
    }

    // === Currency Conversion Functionality ===
    const currencyBtn = document.getElementById('currencyBtn');
    let isINR = true;

    function updatePrices() {
        const INR_TO_USD_RATE = 0.012; 
        const priceContainers = document.querySelectorAll('.price-container');

        priceContainers.forEach(container => {
            const inrPrice = parseFloat(container.dataset.inr);
            const discount = parseFloat(container.dataset.discount);
            
            const discountedInr = inrPrice * (1 - discount / 100);
            const discountedUsd = (discountedInr * INR_TO_USD_RATE).toFixed(2);
            const actualUsd = (inrPrice * INR_TO_USD_RATE).toFixed(2);

            const discountedPriceSpan = container.querySelector('.discounted-price');
            const actualPriceSpan = container.querySelector('.actual-price');

            if (isINR) {
                if (discount > 0) {
                    discountedPriceSpan.textContent = `₹${Math.round(discountedInr)}`;
                    actualPriceSpan.textContent = `₹${inrPrice}`;
                } else {
                    discountedPriceSpan.textContent = `₹${inrPrice}`;
                    actualPriceSpan.textContent = '';
                }
            } else {
                if (discount > 0) {
                    discountedPriceSpan.textContent = `$${discountedUsd}`;
                    actualPriceSpan.textContent = `$${actualUsd}`;
                } else {
                    discountedPriceSpan.textContent = `$${actualUsd}`;
                    actualPriceSpan.textContent = '';
                }
            }
        });
    }

    updatePrices();

    if (currencyBtn) {
        currencyBtn.addEventListener('click', () => {
            isINR = !isINR;
            currencyBtn.textContent = isINR ? 'Convert to USD' : 'Convert to INR';
            updatePrices();
        });
    }

    // === Navigation Links Functionality ===
    const navLinks = document.querySelectorAll('.nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (targetId && targetId.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    window.scrollTo({
                        top: targetSection.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // === Search and Cart Button Functionality ===
    const searchBtn = document.querySelector('.search-icon-btn');
    const searchInput = document.querySelector('.search-input');
    const headerSearchSuggestions = document.getElementById('headerSearchSuggestions');
    const landingSearchInput = document.getElementById('landingSearchInput');
    const landingSearchSuggestions = document.getElementById('landingSearchSuggestions');
    const landingSearchBtn = document.getElementById('landingSearchBtn');
    const cartBtn = document.querySelector('.cart-icon-btn');
    let highlightedElements = [];

    // Header search
    searchBtn.addEventListener('click', () => {
        searchInput.classList.toggle('active');
        if (searchInput.classList.contains('active')) {
            searchInput.focus();
        } else {
            searchInput.value = '';
            removeHighlights();
            headerSearchSuggestions.style.display = 'none';
        }
    });

    searchInput.addEventListener('input', (event) => {
        const query = event.target.value.toLowerCase().trim();
        if (query.length > 0) {
            const matches = allDishNames.filter(dish => dish.includes(query));
            displaySuggestions(matches, headerSearchSuggestions, searchInput);
        } else {
            headerSearchSuggestions.style.display = 'none';
        }
    });

    // Landing section search
    landingSearchBtn.addEventListener('click', () => {
        const query = landingSearchInput.value.trim().toLowerCase();
        if (query) {
            performSearchAndScroll(query);
        } else {
            removeHighlights();
        }
    });

    landingSearchInput.addEventListener('input', (event) => {
        const query = event.target.value.toLowerCase().trim();
        if (query.length > 0) {
            const matches = allDishNames.filter(dish => dish.includes(query));
            displaySuggestions(matches, landingSearchSuggestions, landingSearchInput);
        } else {
            landingSearchSuggestions.style.display = 'none';
        }
    });

    function displaySuggestions(matches, container, inputField) {
        container.innerHTML = '';
        if (matches.length > 0) {
            const ul = document.createElement('ul');
            matches.forEach(match => {
                const li = document.createElement('li');
                li.textContent = match;
                li.addEventListener('click', () => {
                    inputField.value = match;
                    container.style.display = 'none';
                    performSearchAndScroll(match);
                });
                ul.appendChild(li);
            });
            container.appendChild(ul);
            container.style.display = 'block';
        } else {
            container.style.display = 'none';
        }
    }

    function performSearchAndScroll(query) {
        performSearch(query);
        const menuSection = document.getElementById('menu-section');
        if (menuSection) {
            window.scrollTo({
                top: menuSection.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    }

    function performSearch(query) {
        removeHighlights();
        const elementsToSearch = document.querySelectorAll('h1, h2, h3, p, span, li');
        elementsToSearch.forEach(element => {
            const originalText = element.textContent;
            const lowerCaseText = originalText.toLowerCase();

            if (lowerCaseText.includes(query)) {
                const regex = new RegExp(query, 'gi');
                const newText = originalText.replace(regex, `<span class="highlight">${originalText.match(regex)[0]}</span>`);
                element.innerHTML = newText;
                highlightedElements.push(element);
            }
        });
        const firstHighlight = document.querySelector('.highlight');
        if (firstHighlight) {
            firstHighlight.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    function removeHighlights() {
        highlightedElements.forEach(element => {
            element.innerHTML = element.textContent;
        });
        highlightedElements = [];
    }

    // === Carousel Functionality (Final Version) ===
    const carousel = document.querySelector('.popular-carousel');
    const leftArrow = document.querySelector('.carousel-arrow.left-arrow');
    const rightArrow = document.querySelector('.carousel-arrow.right-arrow');
    const popularItems = document.querySelectorAll('.popular-carousel .food-item');
    
    if (carousel && popularItems.length > 0) {
        let currentIndex = 0;
        const itemWidth = popularItems[0].offsetWidth + 20;
        const itemsInView = Math.floor(carousel.parentElement.offsetWidth / itemWidth);

        const updateCarousel = () => {
            carousel.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
        };

        leftArrow.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
            } else {
                currentIndex = popularItems.length - itemsInView;
            }
            updateCarousel();
        });

        rightArrow.addEventListener('click', () => {
            if (currentIndex < popularItems.length - itemsInView) {
                currentIndex++;
            } else {
                currentIndex = 0;
            }
            updateCarousel();
        });

        popularItems.forEach((item, index) => {
            item.addEventListener('mouseenter', () => {
                if (index === currentIndex + 1) {
                    item.classList.add('hovered-item');
                }
            });
            item.addEventListener('mouseleave', () => {
                item.classList.remove('hovered-item');
            });
        });
    }

    // === Video Play/Pause Functionality ===
    const video = document.getElementById('promoVideo');
    const playBtn = document.getElementById('playBtn');

    if (video) {
        playBtn.addEventListener('click', () => {
            if (video.paused) {
                video.play();
            } else {
                video.pause();
            }
        });

        video.addEventListener('click', () => {
            if (video.paused) {
                video.play();
            } else {
                video.pause();
            }
        });

        video.addEventListener('play', () => {
            playBtn.style.display = 'none';
        });

        video.addEventListener('pause', () => {
            playBtn.style.display = 'block';
        });
    }

    // === Modal Functionality ===
    const modal = document.getElementById('requestModal');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelRequestBtn = document.getElementById('cancelRequestBtn');
    const body = document.body;

    const openModal = () => {
        modal.style.display = 'block';
        body.classList.add('no-scroll');
    };

    const closeModal = () => {
        modal.style.display = 'none';
        body.classList.remove('no-scroll');
    };

    if (openModalBtn) {
        openModalBtn.addEventListener('click', openModal);
        closeModalBtn.addEventListener('click', closeModal);
        cancelRequestBtn.addEventListener('click', closeModal);

        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });

        const requestForm = document.getElementById('requestForm');
        requestForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Request submitted! We will contact you soon.');
            closeModal();
        });
    }
});