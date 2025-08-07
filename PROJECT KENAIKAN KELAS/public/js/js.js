// <--- GLOBAL VARIABLES --->
const productsData = [];
let cart = [];
let currentSlide = 0;
let carouselInterval;
let toastTimeout;

// <--- UTILITY FUNCTIONS --->
function convertUsdToIdr(usdPrice) {
    // Kurs USD ke IDR
    return Math.round(usdPrice * 14000);
}

function formatCurrency(amount) {
    return amount.toLocaleString("id-ID");
}

function renderRatingStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';

    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }

    return stars;
}

function showLoading() {
    const loadingIndicator = document.getElementById('loading');
    if (loadingIndicator) loadingIndicator.classList.remove('hidden');
}

function hideLoading() {
    const loadingIndicator = document.getElementById('loading');
    if (loadingIndicator) loadingIndicator.classList.add('hidden');
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    clearTimeout(toastTimeout);

    toast.innerHTML = `
        <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
        <span id="toastMessage">${message}</span>
    `;

    toast.className = 'fixed bottom-8 right-8 px-6 py-4 rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.1)] flex items-center gap-2 z-100 transition-all duration-300 ease-in-out';
    toast.classList.add(type === 'error' ? 'bg-red-500' : 'bg-blue-500', 'text-white', 'opacity-100', 'translate-y-0');

    toastTimeout = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'translate-y-5');
    }, 3000);
}

// <--- CART FUNCTIONS --->
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const cartCountElems = document.querySelectorAll('#cart-count, #cartCount');
    if (!cartCountElems.length) return;
    
    const totalCount = cart.reduce((sum, item) => sum + (item.selected ? item.quantity : 0), 0);
    
    cartCountElems.forEach(elem => {
        elem.textContent = totalCount > 0 ? totalCount : '';
        elem.classList.toggle('hidden', totalCount === 0);
    });
    
    updateSelectAllState();
}

function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += product.quantity || 1;
    } else {
        cart.push({
            ...product,
            quantity: product.quantity || 1,
            selected: true
        });
    }

    saveCart();
    updateCartCount();
    showToast(`${product.title} ditambahkan ke keranjang`, 'success');
    
    // If we're already on the cart page, refresh the cart display
    if (window.location.pathname.includes('keranjang.html')) {
        renderCartPage();
    }
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalElem = document.getElementById('cartTotal');
    const selectAllIcon = document.getElementById('selectAllIcon');
    
    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full text-gray-500 py-10">
                <i class="fas fa-shopping-cart text-4xl mb-4"></i>
                <p class="text-lg">Keranjang belanja kosong</p>
            </div>
        `;
        if (cartTotalElem) cartTotalElem.textContent = "0";
        if (selectAllIcon) selectAllIcon.className = 'far fa-square';
        return;
    }

    let total = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        if (item.selected) {
            total += itemTotal;
        }

        const itemElement = document.createElement('div');
        itemElement.className = 'flex items-start py-3 border-b';
        itemElement.innerHTML = `
            <input type="checkbox" class="mt-4 mr-3 cart-item-checkbox" ${item.selected ? 'checked' : ''} data-index="${index}">
            <img src="${item.image}" alt="${item.title}" class="w-16 h-16 object-contain rounded mr-3">
            <div class="flex-grow">
                <h4 class="font-medium">${item.title}</h4>
                <p class="text-green-600 font-bold my-1">Rp ${formatCurrency(item.price)}</p>
                <div class="flex items-center">
                    <button class="quantity-btn w-8 h-8 bg-gray-200 rounded-l" data-action="decrease" data-index="${index}">-</button>
                    <span class="quantity-display w-10 h-8 flex items-center justify-center bg-gray-100">${item.quantity}</span>
                    <button class="quantity-btn w-8 h-8 bg-gray-200 rounded-r" data-action="increase" data-index="${index}">+</button>
                </div>
            </div>
            <button class="remove-item-btn text-red-600 hover:text-red-800 ml-2" data-index="${index}">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;

        cartItemsContainer.appendChild(itemElement);
    });

    if (cartTotalElem) cartTotalElem.textContent = formatCurrency(total);
    updateSelectAllState();
}

function renderCartPage() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalElem = document.getElementById('cartTotal');
    const totalItemsElem = document.getElementById('totalItems');
    const emptyCartMessage = document.getElementById('emptyCartMessage');
    const selectAllIcon = document.getElementById('selectAllIcon');
    
    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.classList.add('hidden');
        if (emptyCartMessage) emptyCartMessage.classList.remove('hidden');
        if (cartTotalElem) cartTotalElem.textContent = "0";
        if (totalItemsElem) totalItemsElem.textContent = "0";
        if (selectAllIcon) selectAllIcon.className = 'far fa-square';
        return;
    }

    cartItemsContainer.classList.remove('hidden');
    if (emptyCartMessage) emptyCartMessage.classList.add('hidden');

    let total = 0;
    let totalItems = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        if (item.selected) {
            total += itemTotal;
            totalItems += item.quantity;
        }

        const itemElement = document.createElement('div');
        itemElement.className = 'p-4 flex items-start hover:bg-gray-50';
        itemElement.innerHTML = `
            <input type="checkbox" class="mt-4 mr-3 cart-item-checkbox" ${item.selected ? 'checked' : ''} data-index="${index}">
            <img src="${item.image}" alt="${item.title}" class="w-20 h-20 object-contain rounded mr-4">
            <div class="flex-grow">
                <div class="flex justify-between">
                    <h4 class="font-medium">${item.title}</h4>
                    <p class="text-green-600 font-bold">Rp ${formatCurrency(item.price)}</p>
                </div>
                <div class="flex items-center mt-2 mb-3">
                    <div class="text-yellow-400 mr-1 text-sm">
                        ${renderRatingStars(item.rating?.rate || 0)}
                    </div>
                    <span class="text-gray-500 text-xs">(${item.rating?.count || 0})</span>
                </div>
                <div class="flex items-center justify-between">
                    <div class="flex items-center border rounded-lg overflow-hidden">
                        <button class="quantity-btn px-3 py-1 bg-gray-200 hover:bg-gray-300" data-action="decrease" data-index="${index}">-</button>
                        <span class="quantity-display px-4 py-1 bg-gray-100">${item.quantity}</span>
                        <button class="quantity-btn px-3 py-1 bg-gray-200 hover:bg-gray-300" data-action="increase" data-index="${index}">+</button>
                    </div>
                    <button class="remove-item-btn text-red-600 hover:text-red-800 ml-2" data-index="${index}">
                        <i class="fas fa-trash-alt mr-1"></i> Hapus
                    </button>
                </div>
            </div>
        `;

        cartItemsContainer.appendChild(itemElement);
    });

    if (cartTotalElem) cartTotalElem.textContent = formatCurrency(total);
    if (totalItemsElem) totalItemsElem.textContent = totalItems;
    updateSelectAllState();
}

function updateSelectAllState() {
    const selectAllIcon = document.getElementById('selectAllIcon');
    if (!selectAllIcon) return;

    if (cart.length === 0) {
        selectAllIcon.className = 'far fa-square';
        return;
    }

    const allSelected = cart.every(item => item.selected);
    selectAllIcon.className = allSelected ? 'far fa-check-square' : 'far fa-square';
}

function removeCartItem(index) {
    if (index >= 0 && index < cart.length) {
        const removedItem = cart.splice(index, 1)[0];
        saveCart();
        updateCartCount();
        
        if (window.location.pathname.includes('keranjang.html')) {
            renderCartPage();
        } else {
            renderCart();
        }
        
        showToast(`${removedItem.title} dihapus dari keranjang`);
    }
}

function clearCart() {
    if (cart.length === 0) {
        showToast('Keranjang sudah kosong', 'error');
        return;
    }

    if (confirm('Apakah Anda yakin ingin mengosongkan keranjang?')) {
        cart = [];
        saveCart();
        updateCartCount();
        
        if (window.location.pathname.includes('keranjang.html')) {
            renderCartPage();
        } else {
            renderCart();
        }
        
        showToast('Semua item dihapus dari keranjang');
    }
}

// <--- CHECKOUT FUNCTIONS --->
function navigateToCheckout() {
    if (cart.length === 0) {
        showToast('Keranjang belanja kosong', 'error');
        return;
    }

    const selectedItems = cart.filter(item => item.selected);
    if (selectedItems.length === 0) {
        showToast('Pilih produk untuk checkout', 'error');
        return;
    }

    // Simpan data checkout sementara
    const checkoutData = {
        items: selectedItems,
        subtotal: selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        timestamp: new Date().getTime()
    };
    
    localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
    
    // Redirect ke halaman checkout
    window.location.href = 'checkout.html';
}

function checkout() {
    navigateToCheckout();
}

function renderOrderSummary() {
    const orderSummaryItems = document.getElementById('orderSummaryItems');
    const subtotalElement = document.getElementById('subtotal');
    
    if (!orderSummaryItems) return;
    
    orderSummaryItems.innerHTML = '';
    
    const selectedItems = cart.filter(item => item.selected);
    
    if (selectedItems.length === 0) {
        orderSummaryItems.innerHTML = '<p class="text-gray-500 text-center">Tidak ada item yang dipilih</p>';
        subtotalElement.textContent = '0';
        return;
    }
    
    let subtotal = 0;
    
    selectedItems.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'flex items-start';
        itemElement.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="w-16 h-16 object-contain rounded mr-3">
            <div class="flex-grow">
                <h4 class="font-medium text-sm line-clamp-1">${item.title}</h4>
                <p class="text-gray-500 text-xs">${item.quantity} x Rp ${formatCurrency(item.price)}</p>
            </div>
            <p class="font-medium text-sm">Rp ${formatCurrency(itemTotal)}</p>
        `;
        
        orderSummaryItems.appendChild(itemElement);
    });
    
    subtotalElement.textContent = formatCurrency(subtotal);
}

function updateOrderTotal() {
    const subtotalText = document.getElementById('subtotal').textContent;
    const subtotal = parseInt(subtotalText.replace(/\./g, '')) || 0;
    const shippingCostElement = document.getElementById('shippingCost');
    const taxElement = document.getElementById('tax');
    const totalAmountElement = document.getElementById('totalAmount');
    
    // Hitung biaya pengiriman
    let shippingCost = 0;
    const shippingMethod = document.getElementById('shippingMethod');
    const shippingMethodValue = shippingMethod ? shippingMethod.value : '';
    
    if (shippingMethodValue.includes('jne-express')) {
        shippingCost = 25000;
    } else if (shippingMethodValue.includes('jne')) {
        shippingCost = 15000;
    } else if (shippingMethodValue.includes('tiki')) {
        shippingCost = 18000;
    } else if (shippingMethodValue.includes('pos')) {
        shippingCost = 12000;
    }
    
    // Hitung pajak 10%
    const tax = Math.round(subtotal * 0.1);
    
    // Hitung total
    const totalAmount = subtotal + shippingCost + tax;
    
    // Update tampilan
    if (shippingCostElement) shippingCostElement.textContent = formatCurrency(shippingCost);
    if (taxElement) taxElement.textContent = formatCurrency(tax);
    if (totalAmountElement) totalAmountElement.textContent = formatCurrency(totalAmount);
}

function placeOrder() {
    const shippingForm = document.getElementById('shippingForm');
    const paymentMethod = document.querySelector('input[name="payment-method"]:checked');
    
    // Validasi form
    if (!shippingForm || !shippingForm.checkValidity()) {
        showToast('Harap isi semua informasi pengiriman dengan lengkap', 'error');
        return;
    }

    if (!paymentMethod) {
        showToast('Pilih metode pembayaran', 'error');
        return;
    }

    const selectedItems = cart.filter(item => item.selected);
    if (selectedItems.length === 0) {
        showToast('Tidak ada item yang dipilih untuk checkout', 'error');
        return;
    }
    
    showLoading();
    
    // Simulasikan proses checkout
    setTimeout(() => {
        hideLoading();
        
        // Tampilkan modal sukses
        const successModal = document.getElementById('successModal');
        const orderNumber = document.getElementById('orderNumber');
        const orderTotal = document.getElementById('orderTotal');
        const orderPaymentMethod = document.getElementById('orderPaymentMethod');
        const orderProducts = document.getElementById('orderProducts');
        
        // Generate random order number
        const randomOrderNum = 'TOKO' + Math.floor(100000 + Math.random() * 900000);
        if (orderNumber) orderNumber.textContent = '#' + randomOrderNum;
        
        // Set total pembayaran
        if (orderTotal) orderTotal.textContent = 'Rp ' + (document.getElementById('totalAmount')?.textContent || '0');
        
        // Set metode pembayaran
        let paymentMethodText = '';
        switch(paymentMethod.value) {
            case 'bank-transfer':
                paymentMethodText = 'Transfer Bank';
                break;
            case 'credit-card':
                paymentMethodText = 'Kartu Kredit/Debit';
                break;
            case 'e-wallet':
                paymentMethodText = 'Dompet Digital';
                break;
            case 'cod':
                paymentMethodText = 'Bayar di Tempat (COD)';
                break;
        }
        if (orderPaymentMethod) orderPaymentMethod.textContent = paymentMethodText;
        
        // Tampilkan daftar produk yang dibeli
        if (orderProducts) {
            orderProducts.innerHTML = '';
            selectedItems.forEach(item => {
                const productElement = document.createElement('div');
                productElement.className = 'flex justify-between items-center';
                productElement.innerHTML = `
                    <span class="text-sm">${item.quantity} x ${item.title}</span>
                    <span class="text-sm font-medium">Rp ${formatCurrency(item.price * item.quantity)}</span>
                `;
                orderProducts.appendChild(productElement);
            });
        }
        
        // Tampilkan modal
        if (successModal) successModal.classList.remove('hidden');
        
        // Kosongkan keranjang untuk item yang dipilih
        cart = cart.filter(item => !item.selected);
        saveCart();
        updateCartCount();
        
    }, 2000);
}

function addCityOption(selectElement, cityName) {
    const option = document.createElement('option');
    option.value = cityName.toLowerCase().replace(' ', '-');
    option.textContent = cityName;
    selectElement.appendChild(option);
}

function fillUserData() {
    // Ini bisa diganti dengan data user yang sebenarnya
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const phoneNumber = document.getElementById('phoneNumber');
    const address = document.getElementById('address');
    const province = document.getElementById('province');
    const city = document.getElementById('city');
    const postalCode = document.getElementById('postalCode');

    if (fullName) fullName.value = 'Rega Syakib Ramadhan';
    if (email) email.value = 'rega@gmail.com';
    if (phoneNumber) phoneNumber.value = '081234567890';
    if (address) address.value = 'Jl. Contoh No. 123, RT 01/RW 02';
    if (province) province.value = 'DKI Jakarta';
    
    // Trigger change event untuk mengisi kota
    if (province) {
        const event = new Event('change');
        province.dispatchEvent(event);
    }
    
    if (city) city.value = 'jakarta-selatan';
    if (postalCode) postalCode.value = '12345';
}

// <--- PRODUCT LIST FUNCTIONS --->
async function fetchProducts() {
    const loadingIndicator = document.getElementById('loading');
    const productsContainer = document.getElementById('products');
    
    if (!productsContainer) return;

    showLoading();
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        if (!response.ok) throw new Error('Failed to fetch products');

        const data = await response.json();
        productsData.push(...data.map(product => ({
            id: product.id,
            title: product.title,
            price: convertUsdToIdr(product.price), // Convert USD to IDR
            image: product.image,
            description: product.description,
            category: product.category,
            rating: product.rating || { rate: 0, count: 0 }
        })));

        renderProducts();
        hideLoading();
    } catch (error) {
        console.error('Error fetching products:', error);
        hideLoading();
        showToast('Gagal memuat produk. Silakan coba lagi.', 'error');
    }
}

function renderProducts() {
    const productsContainer = document.getElementById('products');
    if (!productsContainer) return;

    productsContainer.innerHTML = '';

    productsData.forEach(product => {
        const card = document.createElement('div');
        card.className = 'bg-white p-4 rounded shadow cursor-pointer flex flex-col hover:-translate-y-1 hover:shadow-lg transition-all duration-300';

        card.innerHTML = `
            <div class="relative">
                <img src="${product.image}" alt="${product.title}" class="w-full h-48 object-contain mb-2" />
            </div>
            <div class="p-2 flex-grow">
                <h3 class="text-sm font-semibold mb-1 line-clamp-2">${product.title}</h3>
                <div class="flex items-center mb-2">
                    <div class="text-yellow-400 mr-1 text-sm">
                        ${renderRatingStars(product.rating.rate)}
                    </div>
                    <span class="text-gray-500 text-xs">(${product.rating.count})</span>
                </div>
                <p class="font-bold mb-2">Rp ${formatCurrency(product.price)}</p>
            </div>
            <button class="add-to-cart-btn bg-yellow-500 text-white rounded py-1 hover:bg-yellow-600 transition" data-id="${product.id}">
                <i class="fas fa-cart-plus mr-1"></i> Tambah ke Keranjang
            </button>
        `;

        card.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-btn')) return;
            window.location.href = `../html/detailproduk.html?id=${product.id}`;
        });

        productsContainer.appendChild(card);
    });
}

// <--- PRODUCT DETAIL FUNCTIONS --->
async function fetchProductDetail(productId) {
    const productDetail = document.getElementById('productDetail');
    if (!productDetail) return;

    try {
        const response = await fetch(`https://fakestoreapi.com/products/${productId}`);
        if (!response.ok) throw new Error('Product not found');
        
        const product = await response.json();
        
        // Simpan data produk asli (dalam USD)
        const originalProductData = {
            id: product.id,
            title: product.title,
            price: product.price, // Harga asli dalam USD
            image: product.image,
            description: product.description,
            category: product.category,
            rating: product.rating || { rate: 0, count: 0 }
        };
        
        // Tampilkan produk dengan harga dalam IDR
        displayProductDetail({
            ...originalProductData,
            price: convertUsdToIdr(product.price) // Konversi ke IDR untuk display
        }, originalProductData);

    } catch (error) {
        console.error('Error fetching product:', error);
        productDetail.innerHTML = `
            <div class="col-span-2 text-center py-10">
                <p class="text-xl text-red-500">Gagal memuat detail produk</p>
                <a href="/" class="text-blue-600 hover:underline mt-4 inline-block">Kembali ke beranda</a>
            </div>
        `;
    }
}

function displayProductDetail(product, originalProductData) {
    const productDetail = document.getElementById('productDetail');
    if (!productDetail) return;

    productDetail.innerHTML = `
        <div class="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
            <img src="${product.image}" alt="${product.title}" class="max-h-96 object-contain">
        </div>
        <div>
            <h1 class="text-2xl font-bold mb-4">${product.title}</h1>
            <p class="text-gray-700 mb-2 capitalize">${product.category}</p>
            
            <div class="flex items-center mb-4">
                <div class="text-yellow-400 mr-2">
                    ${renderRatingStars(product.rating.rate)}
                </div>
                <span class="text-gray-600">${product.rating.rate} (${product.rating.count} reviews)</span>
            </div>
            
            <p class="font-bold text-2xl mb-6">Rp ${formatCurrency(product.price)}</p>
            <p class="mb-6 text-gray-700">${product.description}</p>
            
            <div class="flex items-center gap-4">
                <div class="flex items-center border rounded-lg overflow-hidden">
                    <button id="decreaseQty" class="quantity-btn px-3 py-1 bg-gray-200 hover:bg-gray-300">-</button>
                    <span id="quantity" class="quantity-display px-4 py-1">1</span>
                    <button id="increaseQty" class="quantity-btn px-3 py-1 bg-gray-200 hover:bg-gray-300">+</button>
                </div>
                <button id="addToCart" class="flex-grow bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-4 rounded-lg transition">
                    <i class="fas fa-cart-plus mr-2"></i> Tambah ke Keranjang
                </button>
                <button id="buyNow" class="flex-grow bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition">
                    <i class="fas fa-bolt mr-2"></i> Beli Sekarang
                </button>
            </div>
        </div>
    `;

    // Event listeners for quantity buttons
    document.getElementById('increaseQty').addEventListener('click', () => {
        const quantityElement = document.getElementById('quantity');
        let quantity = parseInt(quantityElement.textContent);
        quantityElement.textContent = quantity + 1;
    });

    document.getElementById('decreaseQty').addEventListener('click', () => {
        const quantityElement = document.getElementById('quantity');
        let quantity = parseInt(quantityElement.textContent);
        if (quantity > 1) {
            quantityElement.textContent = quantity - 1;
        }
    });

    // Add to cart functionality
    document.getElementById('addToCart').addEventListener('click', () => {
        const quantity = parseInt(document.getElementById('quantity').textContent);
        
        // Buat objek produk untuk keranjang dengan harga dalam IDR
        const productForCart = {
            ...originalProductData,
            price: convertUsdToIdr(originalProductData.price),
            quantity: quantity,
            selected: true
        };
        
        addToCart(productForCart);
    });

    // Buy now functionality
    document.getElementById('buyNow').addEventListener('click', () => {
        const quantity = parseInt(document.getElementById('quantity').textContent);
        
        // Buat objek produk untuk keranjang dengan harga dalam IDR
        const productForCart = {
            ...originalProductData,
            price: convertUsdToIdr(originalProductData.price),
            quantity: quantity,
            selected: true
        };
        
        // Kosongkan keranjang dan tambahkan produk ini saja
        cart = [productForCart];
        saveCart();
        updateCartCount();
        
        // Navigasi ke halaman checkout
        navigateToCheckout();
    });
}

// <--- CAROUSEL FUNCTIONS --->
function initCarousel() {
    const carouselItems = document.querySelectorAll('.carousel-item');
    const carouselIndicators = document.querySelectorAll('.carousel-indicator');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (!carouselItems.length) return;

    startAutoSlide();

    prevBtn.addEventListener('click', () => {
        resetAutoSlide();
        showSlide((currentSlide - 1 + carouselItems.length) % carouselItems.length);
    });

    nextBtn.addEventListener('click', () => {
        resetAutoSlide();
        showSlide((currentSlide + 1) % carouselItems.length);
    });

    carouselIndicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            resetAutoSlide();
            showSlide(index);
        });
    });
}

function startAutoSlide() {
    carouselInterval = setInterval(() => {
        const carouselItems = document.querySelectorAll('.carousel-item');
        showSlide((currentSlide + 1) % carouselItems.length);
    }, 5000);
}

function resetAutoSlide() {
    clearInterval(carouselInterval);
    startAutoSlide();
}

function showSlide(index) {
    const carouselItems = document.querySelectorAll('.carousel-item');
    const carouselIndicators = document.querySelectorAll('.carousel-indicator');
    
    carouselItems[currentSlide].classList.remove('active', 'opacity-100');
    carouselItems[currentSlide].classList.add('hidden');
    carouselIndicators[currentSlide].classList.remove('active');

    currentSlide = index;

    carouselItems[currentSlide].classList.remove('hidden');
    carouselItems[currentSlide].classList.add('active', 'opacity-100');
    carouselIndicators[currentSlide].classList.add('active');
}

// <--- SEARCH FUNCTIONALITY --->
function setupSearch() {
    const searchInput = document.getElementById('search-navbar');
    
    if (!searchInput) return;

    function performSearch() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        
        if (searchTerm === '') {
            renderProducts(); // Tampilkan semua produk jika search kosong
            return;
        }

        const filteredProducts = productsData.filter(product => 
            product.title.toLowerCase().includes(searchTerm) || 
            product.category.toLowerCase().includes(searchTerm)
        );

        renderFilteredProducts(filteredProducts);
    }

    // Tambahkan event listener untuk input (bisa mengetik langsung)
    searchInput.addEventListener('input', performSearch);

    // Juga tambahkan event listener untuk tombol enter
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

function renderFilteredProducts(filteredProducts) {
    const productsContainer = document.getElementById('products');
    if (!productsContainer) return;

    if (filteredProducts.length === 0) {
        productsContainer.innerHTML = `
            <div class="col-span-full text-center py-10">
                <i class="fas fa-search text-4xl text-gray-300 mb-4"></i>
                <p class="text-gray-500">Produk tidak ditemukan</p>
                <p class="text-sm text-gray-400 mt-2">Coba kata kunci lain</p>
            </div>
        `;
        return;
    }

    productsContainer.innerHTML = '';

    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'bg-white p-4 rounded shadow cursor-pointer flex flex-col hover:-translate-y-1 hover:shadow-lg transition-all duration-300';

        card.innerHTML = `
            <div class="relative">
                <img src="${product.image}" alt="${product.title}" class="w-full h-48 object-contain mb-2" />
                <button class="absolute top-2 right-2 bg-white p-2 rounded-full shadow-md hover:bg-blue-500 hover:text-white transition add-to-wishlist" data-id="${product.id}">
                    <i class="far fa-heart"></i>
                </button>
            </div>
            <div class="p-2 flex-grow">
                <h3 class="text-sm font-semibold mb-1 line-clamp-2">${product.title}</h3>
                <div class="flex items-center mb-2">
                    <div class="text-yellow-400 mr-1 text-sm">
                        ${renderRatingStars(product.rating.rate)}
                    </div>
                    <span class="text-gray-500 text-xs">(${item.rating.count})</span>
                </div>
                <p class="font-bold mb-2">Rp ${formatCurrency(product.price)}</p>
            </div>
            <button class="add-to-cart-btn bg-yellow-500 text-white rounded py-1 hover:bg-yellow-600 transition" data-id="${product.id}">
                <i class="fas fa-cart-plus mr-1"></i> Tambah ke Keranjang
            </button>
        `;

        card.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-btn') || e.target.closest('.add-to-wishlist')) return;
            window.location.href = `../html/detailproduk.html?id=${product.id}`;
        });

        productsContainer.appendChild(card);
    });
}

// <--- EVENT LISTENERS SETUP --->
function setupEventListeners() {
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('closeCart');
    const overlay = document.getElementById('overlay');
    const cartItemsContainer = document.getElementById('cartItems');
    const selectAllBtn = document.getElementById('selectAllBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    const shippingMethod = document.getElementById('shippingMethod');
    const provinceSelect = document.getElementById('province');

    if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
            if (window.location.pathname.includes('keranjang.html')) {
                // If we're already on the cart page, just refresh
                renderCartPage();
            } else {
                // Otherwise, navigate to the cart page
                window.location.href = 'keranjang.html';
            }
        });
    }
    
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (overlay) overlay.addEventListener('click', closeCart);

    // Handle cart item interactions
    document.addEventListener('click', (e) => {
        if (e.target.closest('.quantity-btn')) {
            const button = e.target.closest('.quantity-btn');
            const action = button.dataset.action;
            const index = parseInt(button.dataset.index);
            const item = cart[index];

            if (action === 'increase') {
                item.quantity++;
            } else if (action === 'decrease' && item.quantity > 1) {
                item.quantity--;
            }

            saveCart();
            updateCartCount();
            
            if (window.location.pathname.includes('keranjang.html')) {
                renderCartPage();
            } else {
                renderCart();
            }
        }

        if (e.target.closest('.remove-item-btn')) {
            const button = e.target.closest('.remove-item-btn');
            const index = parseInt(button.dataset.index);
            removeCartItem(index);
        }

        if (e.target.closest('.add-to-cart-btn')) {
            const button = e.target.closest('.add-to-cart-btn');
            const productId = parseInt(button.dataset.id);
            const product = productsData.find(p => p.id === productId);
            
            if (product) {
                addToCart({
                    ...product,
                    quantity: 1,
                    selected: true
                });
            }
            e.stopPropagation();
        }
    });

    // Handle checkbox changes
    document.addEventListener('change', (e) => {
        if (e.target.classList.contains('cart-item-checkbox')) {
            const index = parseInt(e.target.dataset.index);
            cart[index].selected = e.target.checked;
            saveCart();
            
            if (window.location.pathname.includes('keranjang.html')) {
                renderCartPage();
            } else {
                renderCart();
            }
        }
    });

    if (selectAllBtn) {
        selectAllBtn.addEventListener('click', () => {
            const allSelected = cart.every(item => item.selected);

            cart.forEach(item => {
                item.selected = !allSelected;
            });

            saveCart();
            
            if (window.location.pathname.includes('keranjang.html')) {
                renderCartPage();
            } else {
                renderCart();
            }
            
            showToast(allSelected ? 'Semua item tidak dipilih' : 'Semua item dipilih');
        });
    }

    if (clearAllBtn) clearAllBtn.addEventListener('click', clearCart);
    if (checkoutBtn) checkoutBtn.addEventListener('click', checkout);
    if (placeOrderBtn) placeOrderBtn.addEventListener('click', placeOrder);
    
    if (shippingMethod) {
        shippingMethod.addEventListener('change', updateOrderTotal);
    }
    
    if (provinceSelect) {
        provinceSelect.addEventListener('change', function() {
            const citySelect = document.getElementById('city');
            citySelect.innerHTML = '<option value="">Pilih Kota/Kabupaten</option>';
            
            if (this.value === 'DKI Jakarta') {
                addCityOption(citySelect, 'Jakarta Pusat');
                addCityOption(citySelect, 'Jakarta Barat');
                addCityOption(citySelect, 'Jakarta Selatan');
                addCityOption(citySelect, 'Jakarta Timur');
                addCityOption(citySelect, 'Jakarta Utara');
            } else if (this.value === 'Jawa Barat') {
                addCityOption(citySelect, 'Bandung');
                addCityOption(citySelect, 'Bogor');
                addCityOption(citySelect, 'Depok');
                addCityOption(citySelect, 'Bekasi');
            } else if (this.value === 'Jawa Tengah') {
                addCityOption(citySelect, 'Semarang');
                addCityOption(citySelect, 'Solo');
                addCityOption(citySelect, 'Yogyakarta');
            } else if (this.value === 'Jawa Timur') {
                addCityOption(citySelect, 'Surabaya');
                addCityOption(citySelect, 'Malang');
                addCityOption(citySelect, 'Sidoarjo');
            } else if (this.value === 'Banten') {
                addCityOption(citySelect, 'Tangerang');
                addCityOption(citySelect, 'Serang');
            }
        });
    }
    
    // Handle payment method changes
    document.addEventListener('change', (e) => {
        if (e.target.name === 'payment-method') {
            const creditCardDetails = document.getElementById('creditCardDetails');
            if (e.target.value === 'credit-card') {
                creditCardDetails.classList.remove('hidden');
            } else {
                creditCardDetails.classList.add('hidden');
            }
        }
    });
}

// <--- INITIALIZATION --->
document.addEventListener('DOMContentLoaded', () => {
    // Load cart first
    loadCart();

    // Check which page we're on
    if (window.location.pathname.includes('detailproduk.html')) {
        // Detail page initialization
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        
        if (productId) {
            fetchProductDetail(productId);
        } else {
            const productDetail = document.getElementById('productDetail');
            if (productDetail) {
                productDetail.innerHTML = `
                    <div class="col-span-2 text-center py-10">
                        <p class="text-xl text-red-500">Produk tidak ditemukan</p>
                        <a href="/" class="text-blue-600 hover:underline mt-4 inline-block">Kembali ke beranda</a>
                    </div>
                `;
            }
        }
    } else if (window.location.pathname.includes('keranjang.html')) {
        // Cart page initialization
        renderCartPage();
        setupEventListeners();
    } else if (window.location.pathname.includes('checkout.html')) {
        // Checkout page initialization
        renderOrderSummary();
        updateOrderTotal();
        setupEventListeners();
        fillUserData();
    } else {
        // Main page initialization
        initCarousel();
        fetchProducts();
        setupSearch();
        setupEventListeners();
    }
});

// <--- GLOBAL ACCESS --->
window.closeCart = closeCart;
window.closeSuccessModal = function() {
    document.getElementById('successModal').classList.add('hidden');
}