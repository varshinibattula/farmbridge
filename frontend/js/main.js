/* =============================================
   FarmBridge – Shared JS  (fixed language + image version)
   ============================================= */

const API = 'http://localhost:3000/api';

/* ── AUTH ── */
const getToken  = () => localStorage.getItem('fb_token');
const getUser   = () => { try { return JSON.parse(localStorage.getItem('fb_user')); } catch { return null; } };
const setAuth   = (tk, u) => { localStorage.setItem('fb_token', tk); localStorage.setItem('fb_user', JSON.stringify(u)); };
const clearAuth = () => { localStorage.removeItem('fb_token'); localStorage.removeItem('fb_user'); };

async function apiFetch(path, opts = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res  = await fetch(API + path, { ...opts, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}

/* ── TOAST ── */
function toast(msg, type = 'ok') {
    let c = document.getElementById('toasts');
    if (!c) { c = document.createElement('div'); c.id = 'toasts'; document.body.appendChild(c); }
    const el = document.createElement('div');
    el.className = `toast${type === 'err' ? ' err' : ''}`;
    el.innerHTML = `<span>${type === 'ok' ? '✅' : '❌'}</span>${msg}`;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3500);
}

/* ── TRANSLATIONS ── */
const LANGS = {
en: {
  shopNav:'Shop', farmsNav:'Farms', ordersNav:'Orders', dashNav:'Dashboard',
  login:'Sign In', logout:'Logout', register:'Register',
  heroBadge:'Farm-fresh produce, delivered to your door',
  heroTitle:'From the Farm,', heroGreen:'Straight', heroRest:'to Your Table',
  heroSub:'Connect directly with local farmers. Discover seasonal produce, support sustainable agriculture, and enjoy the freshest ingredients — no middlemen.',
  shopFresh:'Shop Fresh Produce →', joinFarmer:'Join as Farmer',
  featTitle1:'Direct from Farmers', featDesc1:'Buy directly from local farmers. No middlemen, fair prices, freshest quality guaranteed.',
  featTitle2:'Free Delivery', featDesc2:'Free delivery on all orders to your doorstep, quickly and reliably.',
  featTitle3:'100% Organic', featDesc3:'Support sustainable farming. Naturally grown without harmful pesticides.',
  catTitle:'Shop by Category',
  vegetables:'Vegetables', fruits:'Fruits', pulses:'Pulses', dairy:'Dairy', grains:'Grains', others:'Others',
  ctaTitle:'Are You a Farmer?', ctaSub:'Join FarmBridge to sell your produce directly to customers.',
  startSelling:'🌾 Start Selling Today', startShopping:'🛒 Start Shopping',
  inStock:'In Stock', outOfStock:'Out of Stock', allYear:'All Year',
  addToCart:'Add', myOrders:'My Orders', cart:'Cart',
  welcomeBack:'Welcome back,',
  totalProducts:'Total Products', totalOrders:'Total Orders', totalRevenue:'Total Revenue', uniqueBuyers:'Unique Buyers',
  inStock2:'in stock', pending:'0 pending',
  recentOrders:'Recent Orders', viewAll:'View all →',
  quickActions:'Quick Actions', manageProducts:'Manage Products',
  viewOrders:'View Orders', editFarmProfile:'Edit Farm Profile', notifications:'Notifications',
  myProducts:'My Products', addProduct:'+ Add Product',
  searchPlaceholder:'Search products, farms, categories…',
  showing:'Showing', products:'products',
  incomingOrders:'Incoming Orders', incomingOrdersSub:'Manage and fulfill orders from buyers',
  allOrders:'All Orders', confirmed:'Confirmed', processing:'Processing', shipped:'Shipped', delivered:'Delivered', cancelled:'Cancelled',
  confirmOrder:'Confirm Order', startProcessing:'Start Processing', markShipped:'Mark Shipped', markDelivered:'Mark Delivered',
  cancel:'Cancel', items:'Items', buyerInfo:'Buyer Information', deliveryAddr:'Delivery Address',
  addNewProduct:'Add New Product', editProduct:'Edit Product',
  productImage:'Product Image', clickUpload:'Click to upload image or drag & drop',
  prodName:'Product Name *', prodDesc:'Description', category:'Category *', unit:'Unit *',
  price:'Price (₹) *', stockQty:'Stock Quantity *', season:'Season', tags:'Tags (comma-separated)',
  available:'Available for Purchase', toggleSub:'Toggle off to hide from buyers',
  saveProduct:'Save Product', deleteProduct:'Delete', cancelBtn:'Cancel',
  checkoutTitle:'Checkout', deliveryAddress:'Delivery Address', fullAddr:'Full Delivery Address *',
  orderNotes:'Order Notes (Optional)', orderNotesPh:'Any special instructions for the farmer…',
  deliveryInfo:'Delivery Information', freeDelivery:'Free delivery on all orders',
  farmerConfirm:'Farmer will confirm your order within 24 hours', notifStep:"You'll receive notifications at every step",
  orderSummary:'Order Summary', subtotal:'Subtotal', delivery:'Delivery', free:'Free', total:'Total',
  placeOrder:'Place Order', orderPlaced:'Order Placed!',
  orderSuccessMsg:'Your order has been placed successfully. The farmer will confirm it shortly.',
  orderSuccessSub:"You'll receive a notification when your order status changes.",
  viewMyOrders:'View My Orders', continueShopping:'Continue Shopping',
  proceedCheckout:'Proceed to Checkout →',
  noOrdersYet:'No orders yet', noProductsYet:'No products yet',
  iAm:'I am a…', sellProduce:'Sell your produce', buyProduce:'Buy fresh produce',
  farmer:'Farmer', buyer:'Buyer',
  notifTitle:'Notifications', markAllRead:'✓ Mark all read', unread:'unread notification',
  newOrder:'New Order Received!', orderStatus:'Order Status Updated',
},
te: {
  shopNav:'షాప్', farmsNav:'పొలాలు', ordersNav:'ఆర్డర్లు', dashNav:'డాష్‌బోర్డ్',
  login:'సైన్ ఇన్', logout:'లాగ్అవుట్', register:'నమోదు',
  heroBadge:'తాజా పొలం ఉత్పత్తులు, మీ ఇంటికి',
  heroTitle:'పొలం నుండి,', heroGreen:'నేరుగా', heroRest:'మీ బల్ల వరకు',
  heroSub:'స్థానిక రైతులతో నేరుగా సంప్రదించండి. సీజనల్ ఉత్పత్తులు కనుగొనండి, సుస్థిర వ్యవసాయాన్ని ఆదరించండి.',
  shopFresh:'తాజా ఉత్పత్తులు కొనండి →', joinFarmer:'రైతుగా చేరండి',
  featTitle1:'రైతుల నుండి నేరుగా', featDesc1:'స్థానిక రైతుల నుండి నేరుగా కొనండి. మధ్యవర్తులు లేరు, న్యాయమైన ధరలు.',
  featTitle2:'ఉచిత డెలివరీ', featDesc2:'అన్ని ఆర్డర్లపై మీ ఇంటికి ఉచిత డెలివరీ.',
  featTitle3:'100% సేంద్రీయ', featDesc3:'సుస్థిర వ్యవసాయానికి మద్దతు ఇవ్వండి. పురుగుమందులు లేకుండా పండించబడినవి.',
  catTitle:'వర్గం ద్వారా కొనండి',
  vegetables:'కూరగాయలు', fruits:'పళ్ళు', pulses:'పప్పులు', dairy:'పాల ఉత్పత్తులు', grains:'ధాన్యాలు', others:'ఇతరాలు',
  ctaTitle:'మీరు రైతా?', ctaSub:'FarmBridge లో చేరి మీ ఉత్పత్తులు నేరుగా కస్టమర్లకు అమ్మండి.',
  startSelling:'🌾 నేడే అమ్మడం ప్రారంభించండి', startShopping:'🛒 షాపింగ్ చేయండి',
  inStock:'స్టాక్‌లో ఉంది', outOfStock:'స్టాక్ లేదు', allYear:'సంవత్సరమంతా',
  addToCart:'జోడించు', myOrders:'నా ఆర్డర్లు', cart:'కార్ట్',
  welcomeBack:'స్వాగతం,',
  totalProducts:'మొత్తం ఉత్పత్తులు', totalOrders:'మొత్తం ఆర్డర్లు', totalRevenue:'మొత్తం ఆదాయం', uniqueBuyers:'కొనుగోలుదారులు',
  inStock2:'స్టాక్‌లో', pending:'పెండింగ్ లేదు',
  recentOrders:'ఇటీవలి ఆర్డర్లు', viewAll:'అన్నీ చూడు →',
  quickActions:'త్వరిత చర్యలు', manageProducts:'ఉత్పత్తులు నిర్వహించు',
  viewOrders:'ఆర్డర్లు చూడు', editFarmProfile:'పొలం ప్రొఫైల్ సవరించు', notifications:'నోటిఫికేషన్లు',
  myProducts:'నా ఉత్పత్తులు', addProduct:'+ ఉత్పత్తి జోడించు',
  searchPlaceholder:'ఉత్పత్తులు, పొలాలు, వర్గాలు వెతకండి…',
  showing:'చూపిస్తున్నది', products:'ఉత్పత్తులు',
  incomingOrders:'వచ్చే ఆర్డర్లు', incomingOrdersSub:'కొనుగోలుదారుల ఆర్డర్లు నిర్వహించండి',
  allOrders:'అన్ని ఆర్డర్లు', confirmed:'నిర్ధారించబడింది', processing:'ప్రాసెసింగ్', shipped:'పంపబడింది', delivered:'డెలివరీ అయింది', cancelled:'రద్దు',
  confirmOrder:'ఆర్డర్ నిర్ధారించు', startProcessing:'ప్రాసెసింగ్ ప్రారంభించు', markShipped:'పంపినట్లు గుర్తించు', markDelivered:'డెలివరీ అయినట్లు గుర్తించు',
  cancel:'రద్దు', items:'వస్తువులు', buyerInfo:'కొనుగోలుదారు సమాచారం', deliveryAddr:'డెలివరీ చిరునామా',
  addNewProduct:'కొత్త ఉత్పత్తి జోడించు', editProduct:'ఉత్పత్తి సవరించు',
  productImage:'ఉత్పత్తి చిత్రం', clickUpload:'చిత్రం అప్‌లోడ్ చేయడానికి క్లిక్ చేయండి',
  prodName:'ఉత్పత్తి పేరు *', prodDesc:'వివరణ', category:'వర్గం *', unit:'యూనిట్ *',
  price:'ధర (₹) *', stockQty:'స్టాక్ పరిమాణం *', season:'సీజన్', tags:'ట్యాగ్లు',
  available:'కొనుగోలుకు అందుబాటులో', toggleSub:'కొనుగోలుదారులకు దాచడానికి ఆఫ్ చేయండి',
  saveProduct:'ఉత్పత్తి సేవ్ చేయి', deleteProduct:'తొలగించు', cancelBtn:'రద్దు',
  checkoutTitle:'చెక్‌అవుట్', deliveryAddress:'డెలివరీ చిరునామా', fullAddr:'పూర్తి డెలివరీ చిరునామా *',
  orderNotes:'ఆర్డర్ నోట్స్ (ఐచ్ఛికం)', orderNotesPh:'రైతుకు ప్రత్యేక సూచనలు…',
  deliveryInfo:'డెలివరీ సమాచారం', freeDelivery:'అన్ని ఆర్డర్లపై ఉచిత డెలివరీ',
  farmerConfirm:'రైతు 24 గంటల్లో మీ ఆర్డర్ నిర్ధారిస్తారు', notifStep:'ప్రతి దశలో నోటిఫికేషన్ అందుతుంది',
  orderSummary:'ఆర్డర్ సారాంశం', subtotal:'మొత్తం', delivery:'డెలివరీ', free:'ఉచితం', total:'మొత్తం',
  placeOrder:'ఆర్డర్ ఇవ్వండి', orderPlaced:'ఆర్డర్ పెట్టారు!',
  orderSuccessMsg:'మీ ఆర్డర్ విజయవంతంగా పెట్టబడింది. రైతు త్వరలో నిర్ధారిస్తారు.',
  orderSuccessSub:'మీ ఆర్డర్ స్థితి మారినప్పుడు నోటిఫికేషన్ వస్తుంది.',
  viewMyOrders:'నా ఆర్డర్లు చూడు', continueShopping:'షాపింగ్ కొనసాగించు',
  proceedCheckout:'చెక్‌అవుట్ కొనసాగించు →',
  noOrdersYet:'ఆర్డర్లు లేవు', noProductsYet:'ఉత్పత్తులు లేవు',
  iAm:'నేను…', sellProduce:'మీ ఉత్పత్తులు అమ్మండి', buyProduce:'తాజా ఉత్పత్తులు కొనండి',
  farmer:'రైతు', buyer:'కొనుగోలుదారు',
  notifTitle:'నోటిఫికేషన్లు', markAllRead:'✓ అన్నీ చదివినట్లు గుర్తించు', unread:'చదవని నోటిఫికేషన్',
  newOrder:'కొత్త ఆర్డర్ వచ్చింది!', orderStatus:'ఆర్డర్ స్థితి అప్‌డేట్ అయింది',
},
hi: {
  shopNav:'दुकान', farmsNav:'खेत', ordersNav:'ऑर्डर', dashNav:'डैशबोर्ड',
  login:'साइन इन', logout:'लॉगआउट', register:'रजिस्टर',
  heroBadge:'खेत से ताज़ा उत्पाद, आपके दरवाज़े पर',
  heroTitle:'खेत से,', heroGreen:'सीधे', heroRest:'आपकी थाली तक',
  heroSub:'स्थानीय किसानों से सीधे जुड़ें। मौसमी उत्पाद खोजें, टिकाऊ कृषि का समर्थन करें।',
  shopFresh:'ताज़ा उत्पाद खरीदें →', joinFarmer:'किसान के रूप में जुड़ें',
  featTitle1:'किसानों से सीधे', featDesc1:'स्थानीय किसानों से सीधे खरीदें। कोई बिचौलिए नहीं, उचित दाम।',
  featTitle2:'मुफ़्त डिलीवरी', featDesc2:'सभी ऑर्डर पर आपके दरवाज़े तक मुफ़्त डिलीवरी।',
  featTitle3:'100% जैविक', featDesc3:'टिकाऊ खेती का समर्थन करें। कीटनाशकों के बिना उगाया गया।',
  catTitle:'श्रेणी के अनुसार खरीदें',
  vegetables:'सब्ज़ियाँ', fruits:'फल', pulses:'दालें', dairy:'डेयरी', grains:'अनाज', others:'अन्य',
  ctaTitle:'क्या आप किसान हैं?', ctaSub:'FarmBridge पर जुड़ें और अपने उत्पाद सीधे ग्राहकों को बेचें।',
  startSelling:'🌾 आज ही बेचना शुरू करें', startShopping:'🛒 खरीदारी करें',
  inStock:'स्टॉक में है', outOfStock:'स्टॉक नहीं', allYear:'पूरे साल',
  addToCart:'जोड़ें', myOrders:'मेरे ऑर्डर', cart:'कार्ट',
  welcomeBack:'स्वागत है,',
  totalProducts:'कुल उत्पाद', totalOrders:'कुल ऑर्डर', totalRevenue:'कुल आमदनी', uniqueBuyers:'खरीदार',
  inStock2:'स्टॉक में', pending:'0 लंबित',
  recentOrders:'हाल के ऑर्डर', viewAll:'सभी देखें →',
  quickActions:'त्वरित कार्य', manageProducts:'उत्पाद प्रबंधित करें',
  viewOrders:'ऑर्डर देखें', editFarmProfile:'खेत प्रोफ़ाइल संपादित करें', notifications:'सूचनाएं',
  myProducts:'मेरे उत्पाद', addProduct:'+ उत्पाद जोड़ें',
  searchPlaceholder:'उत्पाद, खेत, श्रेणियाँ खोजें…',
  showing:'दिखाया जा रहा है', products:'उत्पाद',
  incomingOrders:'आने वाले ऑर्डर', incomingOrdersSub:'खरीदारों के ऑर्डर प्रबंधित करें',
  allOrders:'सभी ऑर्डर', confirmed:'पुष्टि', processing:'प्रक्रिया', shipped:'भेजा गया', delivered:'पहुंचा दिया', cancelled:'रद्द',
  confirmOrder:'ऑर्डर पुष्टि करें', startProcessing:'प्रक्रिया शुरू करें', markShipped:'भेजा गया चिह्नित करें', markDelivered:'डिलीवर चिह्नित करें',
  cancel:'रद्द करें', items:'वस्तुएं', buyerInfo:'खरीदार जानकारी', deliveryAddr:'डिलीवरी पता',
  addNewProduct:'नया उत्पाद जोड़ें', editProduct:'उत्पाद संपादित करें',
  productImage:'उत्पाद छवि', clickUpload:'छवि अपलोड करने के लिए क्लिक करें',
  prodName:'उत्पाद नाम *', prodDesc:'विवरण', category:'श्रेणी *', unit:'इकाई *',
  price:'कीमत (₹) *', stockQty:'स्टॉक मात्रा *', season:'मौसम', tags:'टैग',
  available:'खरीद के लिए उपलब्ध', toggleSub:'खरीदारों से छुपाने के लिए बंद करें',
  saveProduct:'उत्पाद सहेजें', deleteProduct:'हटाएं', cancelBtn:'रद्द',
  checkoutTitle:'चेकआउट', deliveryAddress:'डिलीवरी पता', fullAddr:'पूरा डिलीवरी पता *',
  orderNotes:'ऑर्डर नोट्स (वैकल्पिक)', orderNotesPh:'किसान के लिए कोई विशेष निर्देश…',
  deliveryInfo:'डिलीवरी जानकारी', freeDelivery:'सभी ऑर्डर पर मुफ़्त डिलीवरी',
  farmerConfirm:'किसान 24 घंटे में आपका ऑर्डर पुष्टि करेगा', notifStep:'हर चरण पर आपको सूचना मिलेगी',
  orderSummary:'ऑर्डर सारांश', subtotal:'उप-कुल', delivery:'डिलीवरी', free:'मुफ़्त', total:'कुल',
  placeOrder:'ऑर्डर दें', orderPlaced:'ऑर्डर हो गया!',
  orderSuccessMsg:'आपका ऑर्डर सफलतापूर्वक दिया गया। किसान जल्द ही पुष्टि करेंगे।',
  orderSuccessSub:'जब आपके ऑर्डर की स्थिति बदलेगी तो आपको सूचना मिलेगी।',
  viewMyOrders:'मेरे ऑर्डर देखें', continueShopping:'खरीदारी जारी रखें',
  proceedCheckout:'चेकआउट करें →',
  noOrdersYet:'कोई ऑर्डर नहीं', noProductsYet:'कोई उत्पाद नहीं',
  iAm:'मैं हूं…', sellProduce:'अपना उत्पाद बेचें', buyProduce:'ताज़ा उत्पाद खरीदें',
  farmer:'किसान', buyer:'खरीदार',
  notifTitle:'सूचनाएं', markAllRead:'✓ सभी पढ़े चिह्नित करें', unread:'अपठित सूचना',
  newOrder:'नया ऑर्डर मिला!', orderStatus:'ऑर्डर स्थिति अपडेट',
}
};

let _lang = localStorage.getItem('fb_lang') || 'en';

function t(k) { return LANGS[_lang]?.[k] || LANGS.en[k] || k; }

/*
  setLang — THE single source of truth for language switching.
  1. Saves to localStorage
  2. Updates all .lang-btn and .dd-lang button active states
  3. Runs translatePage() for [data-i18n] elements
  4. Dispatches 'langchange' custom event so individual pages can re-render dynamic content
  Never override this function. Pages should use: document.addEventListener('langchange', fn)
*/
function setLang(lang) {
    _lang = lang;
    localStorage.setItem('fb_lang', lang);
    // Update ALL language buttons currently in DOM
    document.querySelectorAll('.lang-btn, .dd-lang').forEach(b => {
        b.classList.toggle('active', b.dataset.lang === lang);
    });
    translatePage();
    // Signal pages to re-render their dynamic content
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}

function translatePage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const k = el.dataset.i18n;
        if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el.placeholder !== undefined) {
            el.placeholder = t(k);
        } else {
            el.textContent = t(k);
        }
    });
}

/* ── NAVBAR ── */
function buildNav(type = 'public') {
    const user = getUser();
    const lang = _lang;

    let links = '';
    if (type === 'buyer') {
        links = `<li><a href="/buyer/shop.html" data-i18n="shopNav">${t('shopNav')}</a></li>
                 <li><a href="/farms.html" data-i18n="farmsNav">${t('farmsNav')}</a></li>
                 <li><a href="/buyer/orders.html" data-i18n="ordersNav">${t('ordersNav')}</a></li>`;
    } else if (type === 'farmer') {
        links = `<li><a href="/farmer/dashboard.html" data-i18n="dashNav">${t('dashNav')}</a></li>
                 <li><a href="/farmer/products.html" data-i18n="myProducts">${t('myProducts')}</a></li>
                 <li><a href="/farmer/orders.html" data-i18n="ordersNav">${t('ordersNav')}</a></li>`;
    } else {
        links = `<li><a href="/buyer/shop.html" data-i18n="shopNav">${t('shopNav')}</a></li>
                 <li><a href="/farms.html" data-i18n="farmsNav">${t('farmsNav')}</a></li>`;
    }

    /* Top bar language switcher (always visible) */
    const langSw = `<div class="lang-sw">
        <button class="lang-btn${lang==='en'?' active':''}" data-lang="en" onclick="setLang('en')">EN</button>
        <button class="lang-btn${lang==='te'?' active':''}" data-lang="te" onclick="setLang('te')">TE</button>
        <button class="lang-btn${lang==='hi'?' active':''}" data-lang="hi" onclick="setLang('hi')">HI</button>
    </div>`;

    let right = '';
    if (!user) {
        right = `${langSw}<button class="btn-signin" onclick="location.href='/login.html'" data-i18n="login">${t('login')}</button>`;
    } else {
        const cartBtn = type === 'buyer'
            ? `<a href="/buyer/cart.html" class="icon-btn" title="Cart">🛒<span class="badge-dot" id="cartDot" style="display:none">0</span></a>` : '';
        const notifHref = type === 'farmer' ? '/farmer/notifications.html' : '/buyer/orders.html';
        right = `${langSw}
            <button class="icon-btn" onclick="location.href='${notifHref}'" title="Notifications">
                🔔<span class="badge-dot" id="notifDot" style="display:none">0</span>
            </button>
            ${cartBtn}
            <div class="user-menu">
                <button class="user-trigger" onclick="toggleDrop()">
                    <div class="user-av">${user.name.charAt(0).toUpperCase()}</div>
                    <span class="user-name">${user.name.split(' ')[0]}</span>
                    <span class="user-caret">▾</span>
                </button>
                <div class="dropdown" id="userDrop">
                    <div class="dropdown-head">
                        <div class="dname">${user.name}</div>
                        <div class="drole">${user.role}</div>
                    </div>
                    <!-- Dropdown language buttons — same setLang function -->
                    <div class="dropdown-langs">
                        <button class="dd-lang${lang==='en'?' active':''}" data-lang="en" onclick="setLang('en')">English</button>
                        <button class="dd-lang${lang==='te'?' active':''}" data-lang="te" onclick="setLang('te')">తెలుగు</button>
                        <button class="dd-lang${lang==='hi'?' active':''}" data-lang="hi" onclick="setLang('hi')">हिंदी</button>
                    </div>
                    ${type==='farmer'
                        ? `<a href="/farmer/dashboard.html">📊 <span data-i18n="dashNav">${t('dashNav')}</span></a>
                           <a href="/farmer/products.html">📦 <span data-i18n="myProducts">${t('myProducts')}</span></a>
                           <a href="/farmer/notifications.html">🔔 <span data-i18n="notifications">${t('notifications')}</span></a>`
                        : `<a href="/buyer/orders.html">📦 <span data-i18n="myOrders">${t('myOrders')}</span></a>
                           <a href="/buyer/cart.html">🛒 <span data-i18n="cart">${t('cart')}</span></a>`
                    }
                    <button class="dd-item dd-logout" onclick="doLogout()">→ <span data-i18n="logout">${t('logout')}</span></button>
                </div>
            </div>`;
    }

    return `<nav class="navbar">
        <a href="/index.html" class="nav-logo">
            <div class="nav-logo-icon">🌱</div>
            Farm<span>Bridge</span>
        </a>
        <ul class="nav-links">${links}</ul>
        <div class="nav-right">${right}</div>
    </nav>`;
}

function toggleDrop() { document.getElementById('userDrop')?.classList.toggle('open'); }
document.addEventListener('click', e => { if (!e.target.closest('.user-menu')) document.getElementById('userDrop')?.classList.remove('open'); });

function doLogout() { clearAuth(); location.href = '/login.html'; }

function requireAuth(role) {
    const u = getUser(); const tk = getToken();
    if (!u || !tk) { location.href = '/login.html'; return null; }
    if (role && u.role !== role) {
        location.href = u.role === 'farmer' ? '/farmer/dashboard.html' : '/buyer/shop.html';
        return null;
    }
    return u;
}

/* ── HELPERS ── */
function timeAgo(d) {
    const diff = Date.now() - new Date(d); const m = Math.floor(diff/60000);
    if (m < 60) return m + 'm ago'; const h = Math.floor(m/60);
    if (h < 24) return h + 'h ago';
    return new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short' });
}

function statusColor(s) {
    return { Pending:'#f59e0b', Confirmed:'#3b82f6', Processing:'#8b5cf6', Shipped:'#ef4444', Delivered:'var(--g600)', Cancelled:'#9ca3af' }[s] || '#9ca3af';
}

/* Default image per category — uses Unsplash with cache-bust param to always load fresh */
function defImg(cat) {
    const m = {
        Vegetables:'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop',
        Fruits:'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=600&auto=format&fit=crop',
        Pulses:'https://images.unsplash.com/photo-1515543904379-3d757abe528b?w=600&auto=format&fit=crop',
        Dairy:'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop',
        Grains:'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop',
        Others:'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&auto=format&fit=crop'
    };
    return m[cat] || m.Others;
}

async function loadNotifBadge() {
    if (!getUser()) return;
    try {
        const notifs = await apiFetch('/orders/notifications');
        const unread = notifs.filter(n => !n.is_read).length;
        const dot = document.getElementById('notifDot');
        if (dot && unread > 0) { dot.style.display = 'flex'; dot.textContent = unread > 9 ? '9+' : unread; }
    } catch {}
}

async function loadCartBadge() {
    if (!getUser() || getUser().role !== 'buyer') return;
    try {
        const items = await apiFetch('/orders/cart');
        const total = items.reduce((s, i) => s + i.quantity, 0);
        const dot = document.getElementById('cartDot');
        if (dot && total > 0) { dot.style.display = 'flex'; dot.textContent = total > 9 ? '9+' : total; }
    } catch {}
}