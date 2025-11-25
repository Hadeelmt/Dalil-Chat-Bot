// --- Configuration & State ---
const CONFIG = {
    API_URL: '/api/products',
    CART_URL: '/api/cart',
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent'
};

const STATE = {
    products: [],
    cart: [],
    user: JSON.parse(localStorage.getItem('user')) || null,
    lang: 'en',
    theme: 'light',
    apiKey: localStorage.getItem('gemini_api_key') || '',
    isChatOpen: false,
    chatHistory: []
};

const TRANSLATIONS = {
    en: {
        appTitle: "Dalil Chat-Bot",
        productsTitle: "Our Products",
        askMe: "Ask Me",
        chatHeaderTitle: "AI Assistant",
        welcomeMessage: "Hello! I can help you find products or answer questions about our catalog.",
        placeholder: "Type a message...",
        settingsLabel: "Gemini API Key",
        save: "Save",
        loading: "Loading products...",
        error: "Failed to load products.",
        currency: "$",
        addToCart: "Add to Cart",
        login: "Login",
        logout: "Logout"
    },
    ar: {
        appTitle: "Dalil Chat-Bot",
        productsTitle: "منتجاتنا",
        askMe: "اسألني",
        chatHeaderTitle: "المساعد الذكي",
        welcomeMessage: "مرحباً! يمكنني مساعدتك في العثور على المنتجات أو الإجابة على أسئلتك.",
        placeholder: "اكتب رسالة...",
        settingsLabel: "مفتاح Gemini API",
        save: "حفظ",
        loading: "جاري تحميل المنتجات...",
        error: "فشل تحميل المنتجات.",
        currency: "د.أ",
        addToCart: "أضف للسلة",
        login: "تسجيل دخول",
        logout: "تسجيل خروج"
    }
};

// --- DOM Elements ---
const dom = {
    html: document.documentElement,
    langToggle: document.getElementById('lang-toggle'),
    themeToggle: document.getElementById('theme-toggle'),
    productGrid: document.getElementById('product-grid'),
    loadingSpinner: document.getElementById('loading-products'),

    // Auth & Header
    authBtn: document.getElementById('auth-btn'),
    userDisplay: document.getElementById('user-display'),
    cartBtn: document.getElementById('cart-btn'),
    cartCount: document.getElementById('cart-count'),

    // Modals
    cartModal: document.getElementById('cart-modal'),
    closeCart: document.getElementById('close-cart'),
    cartItems: document.getElementById('cart-items'),
    cartTotal: document.getElementById('cart-total-price'),

    productModal: document.getElementById('product-modal'),
    closeProductModal: document.getElementById('close-product-modal'),
    productForm: document.getElementById('product-form'),
    addProductBtn: document.getElementById('add-product-btn'),

    // Text Elements for Translation
    appTitle: document.getElementById('app-title'),
    productsTitle: document.getElementById('products-title'),
    chatLabel: document.getElementById('chat-label'),
    chatHeaderTitle: document.getElementById('chat-header-title'),
    welcomeMessage: document.getElementById('welcome-message'),
    apiKeyLabel: document.getElementById('api-key-label'),
    saveKeyBtn: document.getElementById('save-key-btn'),

    // Chat Elements
    chatToggleBtn: document.getElementById('chat-toggle-btn'),
    chatWindow: document.getElementById('chat-window'),
    closeChatBtn: document.getElementById('close-chat-btn'),
    settingsBtn: document.getElementById('settings-btn'),
    settingsPanel: document.getElementById('settings-panel'),
    apiKeyInput: document.getElementById('api-key-input'),
    chatMessages: document.getElementById('chat-messages'),
    chatInput: document.getElementById('chat-input'),
    sendBtn: document.getElementById('send-btn')
};

// --- Initialization ---
async function init() {
    // Load saved preferences
    const savedTheme = localStorage.getItem('theme') || 'light';
    const savedLang = localStorage.getItem('lang') || 'en';

    setTheme(savedTheme);
    setLanguage(savedLang);
    updateAuthUI();

    // Initialize API Key input
    if (STATE.apiKey) {
        dom.apiKeyInput.value = STATE.apiKey;
    }

    // Fetch Products
    await fetchProducts();

    // Fetch Cart if logged in
    if (STATE.user) {
        await fetchCart();
    }

    // Event Listeners
    setupEventListeners();
}

// --- Logic: Auth ---
function updateAuthUI() {
    if (STATE.user) {
        dom.userDisplay.textContent = STATE.user.username;
        dom.authBtn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i>'; // Logout icon
        dom.authBtn.onclick = logout;

        // Show Admin Controls
        if (STATE.user.role === 'admin') {
            dom.addProductBtn.classList.remove('hidden');
        } else {
            dom.addProductBtn.classList.add('hidden');
        }
    } else {
        dom.userDisplay.textContent = '';
        dom.authBtn.innerHTML = '<i class="fa-solid fa-user"></i>'; // Login icon
        dom.authBtn.onclick = () => window.location.href = 'login.html';
        dom.addProductBtn.classList.add('hidden');
    }
}

function logout() {
    localStorage.removeItem('user');
    STATE.user = null;
    STATE.cart = [];
    updateAuthUI();
    updateCartUI();
    renderProducts(); // Re-render to hide admin controls
}

// --- Logic: Products ---
async function fetchProducts() {
    dom.loadingSpinner.classList.remove('hidden');
    dom.productGrid.innerHTML = '';

    try {
        const response = await fetch(CONFIG.API_URL);
        const data = await response.json();
        STATE.products = data;
        renderProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
        dom.productGrid.innerHTML = `<p class="error-msg">${TRANSLATIONS[STATE.lang].error}</p>`;
    } finally {
        dom.loadingSpinner.classList.add('hidden');
    }
}

function renderProducts() {
    dom.productGrid.innerHTML = '';

    STATE.products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        // Truncate description
        const desc = product.description.length > 100
            ? product.description.substring(0, 100) + '...'
            : product.description;

        let adminControls = '';
        if (STATE.user && STATE.user.role === 'admin') {
            adminControls = `
                <div class="admin-controls">
                    <button class="admin-btn" onclick="editProduct(${product.id})"><i class="fa-solid fa-pen"></i></button>
                    <button class="admin-btn" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
        }

        card.innerHTML = `
            ${adminControls}
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.title}" class="product-image" loading="lazy">
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title" title="${product.title}">${product.title}</h3>
                <div class="product-price">${TRANSLATIONS[STATE.lang].currency}${product.price}</div>
                <div class="card-actions">
                    <button class="btn-add-cart" onclick="addToCart(${product.id})">
                        ${TRANSLATIONS[STATE.lang].addToCart}
                    </button>
                </div>
            </div>
        `;
        dom.productGrid.appendChild(card);
    });
}

// --- Logic: Admin CRUD ---
function openProductModal(product = null) {
    dom.productModal.classList.remove('hidden');
    if (product) {
        document.getElementById('modal-title').textContent = 'Edit Product';
        document.getElementById('prod-id').value = product.id;
        document.getElementById('prod-title').value = product.title;
        document.getElementById('prod-price').value = product.price;
        document.getElementById('prod-category').value = product.category;
        document.getElementById('prod-image').value = product.image;
        document.getElementById('prod-desc').value = product.description;
    } else {
        document.getElementById('modal-title').textContent = 'Add Product';
        dom.productForm.reset();
        document.getElementById('prod-id').value = '';
    }
}

window.editProduct = (id) => {
    const product = STATE.products.find(p => p.id === id);
    if (product) openProductModal(product);
};

window.deleteProduct = async (id) => {
    if (!confirm('Are you sure?')) return;
    try {
        await fetch(`${CONFIG.API_URL}/${id}`, { method: 'DELETE' });
        await fetchProducts();
    } catch (err) {
        console.error(err);
    }
};

dom.productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    const product = {
        title: document.getElementById('prod-title').value,
        price: parseFloat(document.getElementById('prod-price').value),
        category: document.getElementById('prod-category').value,
        image: document.getElementById('prod-image').value,
        description: document.getElementById('prod-desc').value
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${CONFIG.API_URL}/${id}` : CONFIG.API_URL;

    try {
        await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        dom.productModal.classList.add('hidden');
        await fetchProducts();
    } catch (err) {
        console.error(err);
    }
});

// --- Logic: Cart ---
async function fetchCart() {
    try {
        const res = await fetch(CONFIG.CART_URL, {
            headers: { 'x-user-id': STATE.user.id }
        });
        STATE.cart = await res.json();
        updateCartUI();
    } catch (err) {
        console.error(err);
    }
}

async function saveCart() {
    if (!STATE.user) return;
    try {
        await fetch(CONFIG.CART_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': STATE.user.id
            },
            body: JSON.stringify({ products: STATE.cart })
        });
    } catch (err) {
        console.error(err);
    }
}

window.addToCart = (productId) => {
    if (!STATE.user) {
        alert('Please login to add items to cart');
        return;
    }

    const existing = STATE.cart.find(item => item.productId === productId);
    if (existing) {
        existing.quantity++;
    } else {
        STATE.cart.push({ productId, quantity: 1 });
    }

    updateCartUI();
    saveCart();
};

function updateCartUI() {
    const count = STATE.cart.reduce((acc, item) => acc + item.quantity, 0);
    dom.cartCount.textContent = count;
    dom.cartCount.style.display = count > 0 ? 'block' : 'none';

    // Render Cart Items in Modal
    dom.cartItems.innerHTML = '';
    let total = 0;

    STATE.cart.forEach(item => {
        const product = STATE.products.find(p => p.id === item.productId);
        if (product) {
            const itemTotal = product.price * item.quantity;
            total += itemTotal;

            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div>
                    <strong>${product.title}</strong>
                    <div>$${product.price} x ${item.quantity}</div>
                </div>
                <div>$${itemTotal.toFixed(2)}</div>
            `;
            dom.cartItems.appendChild(div);
        }
    });

    dom.cartTotal.textContent = `$${total.toFixed(2)}`;
}

// --- Logic: Theming ---
function setTheme(theme) {
    STATE.theme = theme;
    dom.html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    // Update icon
    const icon = dom.themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

function toggleTheme() {
    const newTheme = STATE.theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

// --- Logic: Localization ---
function setLanguage(lang) {
    STATE.lang = lang;
    dom.html.setAttribute('lang', lang);
    dom.html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('lang', lang);

    // Update Toggle Text
    dom.langToggle.querySelector('.lang-text').textContent = lang === 'en' ? 'AR' : 'EN';

    // Update UI Texts
    const t = TRANSLATIONS[lang];
    dom.appTitle.textContent = t.appTitle;
    dom.productsTitle.textContent = t.productsTitle;
    dom.chatLabel.textContent = t.askMe;
    dom.chatHeaderTitle.textContent = t.chatHeaderTitle;
    dom.welcomeMessage.textContent = t.welcomeMessage;
    dom.apiKeyLabel.textContent = t.settingsLabel;
    dom.saveKeyBtn.textContent = t.save;
    dom.chatInput.placeholder = t.placeholder;

    // Re-render products to update currency/formatting
    if (STATE.products.length > 0) {
        renderProducts();
    }
}

function toggleLanguage() {
    const newLang = STATE.lang === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
}

// --- Logic: Chatbot (RAG) ---
function toggleChat() {
    STATE.isChatOpen = !STATE.isChatOpen;
    if (STATE.isChatOpen) {
        dom.chatWindow.classList.remove('hidden');
        dom.chatToggleBtn.classList.add('hidden');
        // Focus input
        setTimeout(() => dom.chatInput.focus(), 300);
    } else {
        dom.chatWindow.classList.add('hidden');
        dom.chatToggleBtn.classList.remove('hidden');
    }
}

function toggleSettings() {
    dom.settingsPanel.classList.toggle('hidden');
}

function saveApiKey() {
    const key = dom.apiKeyInput.value.trim();
    if (key) {
        STATE.apiKey = key;
        localStorage.setItem('gemini_api_key', key);
        toggleSettings(); // Close settings
        addBotMessage("API Key saved! You can now ask me about products.");
    }
}

function addUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user-message';
    msgDiv.innerHTML = `<div class="message-content">${text}</div>`;
    dom.chatMessages.appendChild(msgDiv);
    scrollToBottom();
}

function addBotMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot-message';
    // Parse markdown-like bolding if needed, but simple text for now
    // Simple bold formatting for **text**
    const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    msgDiv.innerHTML = `<div class="message-content">${formattedText}</div>`;
    dom.chatMessages.appendChild(msgDiv);
    scrollToBottom();
}

function addTypingIndicator() {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot-message typing-id';
    msgDiv.innerHTML = `
        <div class="message-content">
            <div class="typing-indicator">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        </div>`;
    dom.chatMessages.appendChild(msgDiv);
    scrollToBottom();
    return msgDiv;
}

function removeTypingIndicator(element) {
    if (element) element.remove();
}

function scrollToBottom() {
    dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
}

async function handleSendMessage() {
    const text = dom.chatInput.value.trim();
    if (!text) return;

    if (!STATE.apiKey) {
        addUserMessage(text);
        dom.chatInput.value = '';
        setTimeout(() => {
            addBotMessage("Please enter your Gemini API Key in the settings (gear icon) to chat.");
            dom.settingsPanel.classList.remove('hidden');
        }, 500);
        return;
    }

    addUserMessage(text);
    dom.chatInput.value = '';
    dom.sendBtn.disabled = true;

    const typingIndicator = addTypingIndicator();

    try {
        const response = await callGeminiAPI(text);
        removeTypingIndicator(typingIndicator);
        addBotMessage(response);
    } catch (error) {
        removeTypingIndicator(typingIndicator);
        console.error(error);
        addBotMessage("Sorry, I encountered an error. Please check your API Key or try again later.");
    } finally {
        dom.sendBtn.disabled = false;
        dom.chatInput.focus();
    }
}

async function callGeminiAPI(userQuery) {
    // RAG: Construct Context
    // We limit context size to avoid token limits, but for 20 products it's fine.
    const productContext = STATE.products.map(p =>
        `- ${p.title} (${p.category}): $${p.price}. ${p.description}`
    ).join('\n');

    const systemPrompt = `
    You are a helpful shopping assistant for an e-commerce store.
    Your name is Dalil - دليل 
    Here is the list of available products:
    ${productContext}
    
    Answer the user's question based ONLY on the product list above.
    If the user asks about something not in the list, politely say you don't have that information.
    Keep answers concise and helpful.
    User Language: ${STATE.lang === 'ar' ? 'Arabic' : 'English'}. Respond in this language.
    `;

    const payload = {
        contents: [{
            parts: [{
                text: systemPrompt + "\n\nUser Question: " + userQuery
            }]
        }]
    };

    const url = `${CONFIG.GEMINI_API_URL}?key=${STATE.apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error('API Request Failed');
    }

    const data = await response.json();

    // Extract text from Gemini response
    if (data.candidates && data.candidates.length > 0 && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
    } else {
        return "I'm not sure how to answer that.";
    }
}

// --- Event Listeners ---
function setupEventListeners() {
    dom.themeToggle.addEventListener('click', toggleTheme);
    dom.langToggle.addEventListener('click', toggleLanguage);

    dom.chatToggleBtn.addEventListener('click', toggleChat);
    dom.closeChatBtn.addEventListener('click', toggleChat);
    dom.settingsBtn.addEventListener('click', toggleSettings);
    dom.saveKeyBtn.addEventListener('click', saveApiKey);

    dom.sendBtn.addEventListener('click', handleSendMessage);
    dom.chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSendMessage();
    });

    dom.chatInput.addEventListener('input', (e) => {
        dom.sendBtn.disabled = e.target.value.trim() === '';
    });

    // Cart & Modal Events
    dom.cartBtn.addEventListener('click', () => dom.cartModal.classList.remove('hidden'));
    dom.closeCart.addEventListener('click', () => dom.cartModal.classList.add('hidden'));

    dom.addProductBtn.addEventListener('click', () => openProductModal());
    dom.closeProductModal.addEventListener('click', () => dom.productModal.classList.add('hidden'));
}

// Start App
init();
