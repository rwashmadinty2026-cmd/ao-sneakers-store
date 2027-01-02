/* AO Sneakers Store logic — shared by storefront (index.html) and admin (/admin).
   Firebase (project alwa-f93ad) is the central storage when Firestore/Auth are enabled;
   otherwise everything falls back to localStorage on this device (same pattern as Mira Baby). */
(function(){
"use strict";

var DEFAULT_CATEGORIES = [
  { name: "Running", icon: "🏃", desc: "جري وراحة يومية" },
  { name: "Soccer", icon: "⚽", desc: "أحذية ملاعب احترافية" }
];

function U(id, w){ return "https://images.unsplash.com/" + id + "?q=80&w=" + (w || 1000) + "&auto=format&fit=crop"; }

var DEFAULT_PRODUCTS = [
  {id:"nike-air-max-90-premium", name:"Nike Air Max 90 Premium", brand:"Nike", category:"Running", cat:"Running", price:6850, oldPrice:7900, old:7900, image:U("photo-1549298916-b41d501d3772"), sizes:[40,41,42,43,44,45], badge:"الأكثر مبيعاً", colorway:"Black / Black", featured:1, desc:"أيقونة الـ Air Max الكلاسيكية بخامات بريميوم ووحدة Air مرئية لامتصاص الصدمات. قطعة أصلية 100% بالعلبة، مريحة للبس اليومي والجري الخفيف."},
  {id:"nike-air-max-2017", name:"Nike Air Max 2017", brand:"Nike", category:"Running", cat:"Running", price:7200, oldPrice:0, old:0, image:U("photo-1512374382149-233c42b6a83b"), sizes:[41,42,43,44,45], colorway:"Triple Black", featured:1, desc:"وحدة Air كاملة الطول مع جزء علوي من الشبك الهندسي لراحة وتهوية عالية. إصدار أسود كامل — أصلي بالعلبة من AO."},
  {id:"adidas-galaxy", name:"Adidas Galaxy Running", brand:"Adidas", category:"Running", cat:"Running", price:3450, oldPrice:4100, old:4100, image:U("photo-1608231387042-66d1773070a5"), sizes:[40,41,42,43,44], badge:"عرض خاص", colorway:"Grey / Black / White", featured:1, desc:"حذاء جري يومي خفيف بنعل Cloudfoam مريح وشبك قابل للتنفس. اختيار عملي ممتاز للجامعة والشغل والرياضة — أصلي 100%."},
  {id:"adidas-runfalcon-6", name:"Adidas Runfalcon 6 Cloudfoam", brand:"Adidas", category:"Running", cat:"Running", price:3650, oldPrice:0, old:0, image:U("photo-1595950653106-6c9ebd614d3a"), sizes:[41,42,43,44,45], colorway:"Grey Two / Dark Blue", desc:"نعل Cloudfoam لامتصاص ممتاز للصدمات ووزن خفيف للجري لمسافات طويلة. أصلي بالعلبة مع ضمان AO للأصالة."},
  {id:"puma-velocity-nitro", name:"Puma Velocity Nitro", brand:"Puma", category:"Running", cat:"Running", price:5200, oldPrice:0, old:0, image:U("photo-1606107557195-0e29a4b5b4aa"), sizes:[40,41,42,43,44], badge:"جديد", colorway:"White / Black", featured:1, desc:"تقنية Nitro الرغوية من Puma لاستجابة عالية في كل خطوة، مع تصميم نظيف بريميوم. أصلي 100% من Always Original."},
  {id:"nike-mercurial-cleats", name:"Nike Mercurial Vapor FG", brand:"Nike", category:"Soccer", cat:"Soccer", price:8900, oldPrice:10200, old:10200, image:U("photo-1511886929837-354d827aae26"), sizes:[40,41,42,43,44,45], badge:"Soccer", colorway:"Black / Gold", featured:1, desc:"حذاء كرة قدم احترافي للملاعب الطبيعية بخفة استثنائية وقبضة ممتازة. مصمم للسرعة والانطلاق — أصلي بالعلبة."},
  {id:"new-balance-fresh-foam", name:"New Balance Fresh Foam X", brand:"New Balance", category:"Running", cat:"Running", price:5400, oldPrice:0, old:0, image:U("photo-1552346154-21d32810aba3"), sizes:[41,42,43,44], colorway:"Grey / White", desc:"راحة Fresh Foam الأسطورية للجري والمشي الطويل، بثبات عالٍ وخامات بريميوم. أصلي 100% من AO Sneakers Store."},
  {id:"adidas-advantage", name:"Adidas Advantage Original", brand:"Adidas", category:"Running", cat:"Running", price:3100, oldPrice:3600, old:3600, image:U("photo-1560769629-975ec94e6a86"), sizes:[40,41,42,43], badge:"وصل حديثاً", colorway:"Black / Gold Edition", desc:"إصدار Advantage الأصلي بالعلبة — مظهر نظيف وبسيط يناسب كل إطلالاتك. متوفر الآن لدى Always Original."}
];

function clone(v){ try{ return JSON.parse(JSON.stringify(v)); }catch(e){ return v; } }
function loadStoreList(key, fallback){
  try{ var v = JSON.parse(localStorage.getItem(key) || "null"); return (Array.isArray(v) && v.length) ? v : clone(fallback); }
  catch(e){ return clone(fallback); }
}
var CATEGORIES = loadStoreList("ao_categories_v2", DEFAULT_CATEGORIES);
var PRODUCTS = loadStoreList("ao_products_v2", DEFAULT_PRODUCTS);
var DEFAULT_SITE_CONTENT = {
  whatsappNumber: "201110141818",
  whatsappMessage: "أهلاً، محتاج أستفسر عن موديل من المتجر.",
  facebookUrl: "https://www.facebook.com/profile.php?id=61589532458209",
  instagramUrl: "https://www.instagram.com/always.original1/",
  tiktokUrl: "https://www.tiktok.com/@alwaysoriginal88",
  pageTitle: "Always Original | AO Sneakers Store — أحذية أصلية 100%",
  pageDescription: "Always Original (AO) Sneakers Store. أحذية أصلية 100% بالعلبة من Nike وAdidas وPuma وUnder Armour وNew Balance. توصيل لجميع المحافظات وطلب مباشر من الموقع.",
  socialDescription: "Not Just Sneakers… It's a Lifestyle · Original Pieces Only · Minimal · Clean · Premium",
  navHome: "الرئيسية", navShop: "المتجر", navRunning: "Running", navSoccer: "Soccer", navAbout: "عن البراند", navContact: "تواصل معانا", headerShop: "المتجر",
  heroPill: "✦ AO · ALWAYS ORIGINAL · SNEAKERS STORE", heroTitle: "Not Just Sneakers…", heroSubtitle: "It's a Lifestyle",
  heroDescription: "أحذية أصلية 100% بالعلبة من Nike وAdidas وPuma وUnder Armour وNew Balance. Minimal · Clean · Premium — توصيل لباب بيتك في أي محافظة.",
  heroShop: "🛍 تسوق دلوقتي", heroWhatsapp: "📲 تواصل واتساب", trustOriginal: "أصلي 100% بالعلبة", trustDelivery: "توصيل جميع المحافظات", trustFollowers: "+144K متابع على فيسبوك",
  bestSellersKicker: "BEST SELLERS", bestSellersTitle: "الأكثر طلباً", catalogLink: "الكتالوج كامل ←", cardOriginalBadge: "Original 100%",
  aboutKicker: "ABOUT AO", aboutTitle: "Always Original", aboutSubtitle: "مش مجرد محل… أسلوب حياة",
  aboutDescription: "بنقدّم لك أحذية أصلية 100% من أكبر البراندات العالمية — Nike، Adidas، Puma، Under Armour وNew Balance — بالعلبة وبأعلى جودة. فلسفتنا بسيطة: Minimal · Clean · Premium.",
  featureOriginalTitle: "أصلي 100%", featureOriginalText: "قطع أصلية بالعلبة فقط، بدون أي تقليد", featureDeliveryTitle: "جميع المحافظات", featureDeliveryText: "توصيل لباب البيت في أي محافظة", featureSupportTitle: "خدمة عملاء", featureSupportText: "فريقنا جاهز يرد على استفساراتك عبر واتساب.",
  aboutFacebook: "تابعنا على فيسبوك", aboutInstagram: "تابعنا على إنستجرام", aboutTikTok: "تابعنا على تيك توك", ctaTitle: "جاهز تلاقي", ctaAccent: "مقاسك الأصلي؟",
  ctaDescription: "اختار الموديل والمقاس، املأ بياناتك، وأكّد الطلب في ثواني — وهنكلّمك نأكد التوفر والسعر والتوصيل لباب بيتك في أي محافظة.",
  ctaShop: "🛍 تصفح المتجر", ctaModels: "👟 شوف الموديلات",
  footerDescription: "Not Just Sneakers… It's a Lifestyle. قطع أصلية فقط — Minimal · Clean · Premium. توصيل لجميع المحافظات.",
  footerFacebook: "تابعنا على فيسبوك", footerInstagram: "تابعنا على إنستجرام", footerTikTok: "تابعنا على تيك توك", footerShopTitle: "تسوق", footerAllProducts: "كل المنتجات", footerRunning: "Running", footerSoccer: "Soccer",
  footerContactTitle: "تواصل", footerHours: "مفتوح يومياً", footerWhatsapp: "تواصل واتساب",
  shopKicker: "AO CATALOG", shopTitle: "المتجر الأصلي", shopDescription: "كل القطع أصلية 100% وبالعلبة. صفّي حسب البراند أو الفئة أو المقاس، واطلب مقاسك مباشرة من صفحة المنتج.",
  shopFilters: "⚙ بحث وتصفية", shopSearch: "بحث بالاسم", shopSearchPlaceholder: "مثال: Air Max", shopBrand: "البراند", shopCategory: "الفئة", shopSort: "الترتيب", shopSize: "المقاس", shopMaxPrice: "أقصى سعر:",
  sortFeatured: "الأكثر تميزاً", sortPriceAsc: "السعر: من الأقل", sortPriceDesc: "السعر: من الأعلى", sortName: "الاسم أبجدياً", shopProductCount: "منتج متاح", shopReset: "إعادة تعيين الفلاتر", noResultsTitle: "لا توجد نتائج مطابقة", noResultsText: "جرّب توسّع نطاق السعر أو شيل فلتر المقاس.", shopViewAll: "عرض الكل",
  productNotFoundTitle: "المنتج مش موجود", productNotFoundText: "ممكن يكون اتباع أو اتشال من الكتالوج.", productBack: "ارجع للمتجر", productOriginal: "Original 100% · بالعلبة", productGalleryHint: "مرّر أو دوس الأسهم لعرض باقي الصور 📸", productSimilar: "منتجات", productSimilarAccent: "مشابهة",
  productAvailable: "● متوفر — اطلب دلوقتي", productSizeTitle: "اختار المقاس", orderBoxTitle: "📦 بيانات التوصيل", orderHint: "املأ بياناتك وبعدين دوس تأكيد الطلب — طلبك هيتسجل عندنا فورًا وهنكلّمك للتأكيد.",
  customerNameLabel: "الاسم بالكامل *", customerNamePlaceholder: "مثال: أحمد محمد", customerPhoneLabel: "رقم التليفون *", customerPhonePlaceholder: "01xxxxxxxxx", customerCityLabel: "المحافظة / المدينة *", customerCityPlaceholder: "مثال: المحافظة والمدينة", customerAddressLabel: "العنوان بالتفصيل *", customerAddressPlaceholder: "الشارع ورقم العمارة والعلامة المميزة", customerNotesLabel: "ملاحظات (اختياري)", customerNotesPlaceholder: "أي تفاصيل تحب تقولهالنا عن الطلب أو التوصيل",
  orderConfirm: "✓ تأكيد الطلب", orderPaymentHint: "الدفع عند الاستلام — هنكلّمك على رقمك نأكد الطلب والتوصيل.", productFeatureOriginal: "✓ أصلي 100% بالعلبة", productFeatureDelivery: "➜ توصيل جميع المحافظات", productFeatureInspect: "◎ معاينة عند الاستلام", productServiceLine: "✓ Always Original — التوصيل متاح لجميع المحافظات",
  relatedTitle: "منتجات", relatedAccent: "مشابهة", msgChooseSize: "اختار مقاسك الأول 👟", msgEnterName: "اكتب الاسم بالكامل ✍️", msgEnterPhone: "اكتب رقم موبايل مصري صح (11 رقم) 📱", msgEnterCity: "اكتب المحافظة / المدينة 📍", msgEnterAddress: "اكتب العنوان بالتفصيل عشان التوصيل يوصلك بسرعة 🏠", orderSubmitting: "جاري تأكيد الطلب… ⏳",
  thankYouPrefix: "شكرًا ليك يا ", thankYouSuffix: " 🎉", thankYouSuccess: "طلبك اتسجل عندنا بنجاح ✅", thankYouContact: "هنكلّمك على رقمك في أقرب وقت نأكد التوفر ونرتّب التوصيل لباب بيتك في أي محافظة.", thankYouSound: "🔊 شغّلنا ليك رسالة الشكر الصوتية — لو الصوت ما اشتغلش، اتأكد إن صوت الموبايل شغال.", thankYouContinue: "🛍 كمّل تسوق", thankYouHome: "🏠 الرئيسية"
};

var SITE_CONTENT_GROUPS = [
  { title: "التواصل", fields: [
    { key: "whatsappNumber", label: "رقم واتساب (بصيغة دولية أو رقم مصري يبدأ بـ 01)", type: "tel" },
    { key: "whatsappMessage", label: "رسالة واتساب الافتراضية", type: "text" }
  ]},
  { title: "اللينكات", fields: [
    { key: "facebookUrl", label: "رابط فيسبوك", type: "text" },
    { key: "instagramUrl", label: "رابط إنستجرام", type: "text" },
    { key: "tiktokUrl", label: "رابط تيك توك", type: "text" }
  ]},
  { title: "عنوان ووصف الصفحة", fields: [
    { key: "pageTitle", label: "عنوان الصفحة في المتصفح", type: "text" },
    { key: "pageDescription", label: "وصف الصفحة ونتائج البحث", type: "textarea" },
    { key: "socialDescription", label: "وصف المشاركة على الشبكات", type: "textarea" }
  ]},
  { title: "القائمة الرئيسية", fields: [
    { key: "navHome", label: "الرئيسية", type: "text" }, { key: "navShop", label: "المتجر", type: "text" },
    { key: "navRunning", label: "قسم Running", type: "text" }, { key: "navSoccer", label: "قسم Soccer", type: "text" },
    { key: "navAbout", label: "عن البراند", type: "text" }, { key: "navContact", label: "التواصل", type: "text" }, { key: "headerShop", label: "زر المتجر في القائمة", type: "text" }
  ]},
  { title: "الصفحة الرئيسية — الواجهة", fields: [
    { key: "heroPill", label: "الشارة الصغيرة", type: "text" }, { key: "heroTitle", label: "العنوان الرئيسي", type: "text" },
    { key: "heroSubtitle", label: "السطر الثاني من العنوان", type: "text" }, { key: "heroDescription", label: "الوصف الرئيسي", type: "textarea" },
    { key: "heroShop", label: "زر التسوق", type: "text" }, { key: "heroWhatsapp", label: "زر واتساب", type: "text" },
    { key: "trustOriginal", label: "ميزة الثقة 1", type: "text" }, { key: "trustDelivery", label: "ميزة الثقة 2", type: "text" }, { key: "trustFollowers", label: "ميزة الثقة 3", type: "text" },
    { key: "bestSellersKicker", label: "عنوان قسم المنتجات الصغير", type: "text" }, { key: "bestSellersTitle", label: "عنوان قسم المنتجات", type: "text" }, { key: "catalogLink", label: "رابط الكتالوج", type: "text" }, { key: "cardOriginalBadge", label: "شارة أصالة المنتج", type: "text" }
  ]},
  { title: "عن البراند والمميزات", fields: [
    { key: "aboutKicker", label: "العنوان الصغير", type: "text" }, { key: "aboutTitle", label: "اسم البراند في العنوان", type: "text" },
    { key: "aboutSubtitle", label: "السطر الفرعي", type: "text" }, { key: "aboutDescription", label: "وصف البراند", type: "textarea" },
    { key: "featureOriginalTitle", label: "الميزة الأولى — العنوان", type: "text" }, { key: "featureOriginalText", label: "الميزة الأولى — الوصف", type: "textarea" },
    { key: "featureDeliveryTitle", label: "الميزة الثانية — العنوان", type: "text" }, { key: "featureDeliveryText", label: "الميزة الثانية — الوصف", type: "textarea" },
    { key: "featureSupportTitle", label: "الميزة الثالثة — العنوان", type: "text" }, { key: "featureSupportText", label: "الميزة الثالثة — الوصف", type: "textarea" }, { key: "aboutFacebook", label: "زر فيسبوك", type: "text" }
  ]},
  { title: "دعوة للتسوق", fields: [
    { key: "ctaTitle", label: "عنوان الدعوة", type: "text" }, { key: "ctaAccent", label: "الكلمات المميزة في العنوان", type: "text" },
    { key: "ctaDescription", label: "الوصف", type: "textarea" }, { key: "ctaShop", label: "زر تصفح المتجر", type: "text" }, { key: "ctaModels", label: "زر عرض الموديلات", type: "text" }
  ]},
  { title: "التذييل (أسفل الموقع)", fields: [
    { key: "footerDescription", label: "وصف البراند", type: "textarea" }, { key: "footerFacebook", label: "رابط فيسبوك", type: "text" },
    { key: "footerShopTitle", label: "عنوان قائمة التسوق", type: "text" }, { key: "footerAllProducts", label: "كل المنتجات", type: "text" },
    { key: "footerRunning", label: "Running", type: "text" }, { key: "footerSoccer", label: "Soccer", type: "text" },
    { key: "footerContactTitle", label: "عنوان التواصل", type: "text" }, { key: "footerHours", label: "ساعات العمل", type: "text" }, { key: "footerWhatsapp", label: "رابط واتساب", type: "text" }
  ]},
  { title: "صفحة المتجر والفلاتر", fields: [
    { key: "shopKicker", label: "العنوان الصغير", type: "text" }, { key: "shopTitle", label: "عنوان المتجر", type: "text" }, { key: "shopDescription", label: "وصف المتجر", type: "textarea" },
    { key: "shopFilters", label: "عنوان الفلاتر", type: "text" }, { key: "shopSearch", label: "بحث بالاسم", type: "text" }, { key: "shopSearchPlaceholder", label: "مثال البحث", type: "text" },
    { key: "shopBrand", label: "البراند", type: "text" }, { key: "shopCategory", label: "الفئة", type: "text" }, { key: "shopSort", label: "الترتيب", type: "text" }, { key: "shopSize", label: "المقاس", type: "text" }, { key: "shopMaxPrice", label: "السعر الأقصى", type: "text" },
    { key: "sortFeatured", label: "ترتيب: المميز", type: "text" }, { key: "sortPriceAsc", label: "ترتيب: الأرخص", type: "text" }, { key: "sortPriceDesc", label: "ترتيب: الأغلى", type: "text" }, { key: "sortName", label: "ترتيب: الاسم", type: "text" },
    { key: "shopProductCount", label: "وصف عدد المنتجات", type: "text" }, { key: "shopReset", label: "إعادة تعيين الفلاتر", type: "text" }, { key: "noResultsTitle", label: "عنوان عدم وجود نتائج", type: "text" }, { key: "noResultsText", label: "وصف عدم وجود نتائج", type: "textarea" }, { key: "shopViewAll", label: "زر عرض الكل", type: "text" }
  ]},
  { title: "صفحة المنتج وإتمام الطلب", fields: [
    { key: "productNotFoundTitle", label: "المنتج غير موجود — العنوان", type: "text" }, { key: "productNotFoundText", label: "المنتج غير موجود — الوصف", type: "textarea" }, { key: "productBack", label: "العودة للمتجر", type: "text" },
    { key: "productOriginal", label: "شارة أصالة المنتج", type: "text" }, { key: "productGalleryHint", label: "تلميح معرض الصور", type: "text" }, { key: "productAvailable", label: "حالة التوفر", type: "text" }, { key: "productSizeTitle", label: "اختيار المقاس", type: "text" },
    { key: "orderBoxTitle", label: "عنوان بيانات التوصيل", type: "text" }, { key: "orderHint", label: "تعليمات الطلب", type: "textarea" }, { key: "customerNameLabel", label: "حقل الاسم", type: "text" }, { key: "customerNamePlaceholder", label: "مثال الاسم", type: "text" },
    { key: "customerPhoneLabel", label: "حقل التليفون", type: "text" }, { key: "customerPhonePlaceholder", label: "مثال رقم التليفون", type: "text" }, { key: "customerCityLabel", label: "حقل المحافظة/المدينة", type: "text" }, { key: "customerCityPlaceholder", label: "مثال المحافظة/المدينة", type: "text" },
    { key: "customerAddressLabel", label: "حقل العنوان", type: "text" }, { key: "customerAddressPlaceholder", label: "مثال العنوان", type: "text" }, { key: "customerNotesLabel", label: "حقل الملاحظات", type: "text" }, { key: "customerNotesPlaceholder", label: "مثال الملاحظات", type: "text" },
    { key: "orderConfirm", label: "زر تأكيد الطلب", type: "text" }, { key: "orderPaymentHint", label: "معلومة الدفع", type: "textarea" }, { key: "productFeatureOriginal", label: "ميزة الطلب: الأصالة", type: "text" }, { key: "productFeatureDelivery", label: "ميزة الطلب: التوصيل", type: "text" }, { key: "productFeatureInspect", label: "ميزة الطلب: المعاينة", type: "text" }, { key: "productServiceLine", label: "سطر الخدمة", type: "text" },
    { key: "relatedTitle", label: "عنوان المنتجات المقترحة", type: "text" }, { key: "relatedAccent", label: "الكلمة المميزة للمنتجات المقترحة", type: "text" },
    { key: "msgChooseSize", label: "رسالة اختيار المقاس", type: "text" }, { key: "msgEnterName", label: "رسالة الاسم", type: "text" }, { key: "msgEnterPhone", label: "رسالة رقم التليفون", type: "text" }, { key: "msgEnterCity", label: "رسالة المدينة", type: "text" }, { key: "msgEnterAddress", label: "رسالة العنوان", type: "text" }, { key: "orderSubmitting", label: "حالة إرسال الطلب", type: "text" }
  ]},
  { title: "رسالة تأكيد الطلب", fields: [
    { key: "thankYouPrefix", label: "بداية رسالة الشكر (قبل اسم العميل)", type: "text" }, { key: "thankYouSuffix", label: "نهاية رسالة الشكر", type: "text" }, { key: "thankYouSuccess", label: "تأكيد تسجيل الطلب", type: "text" },
    { key: "thankYouContact", label: "معلومة متابعة الطلب", type: "textarea" }, { key: "thankYouSound", label: "معلومة الصوت", type: "textarea" }, { key: "thankYouContinue", label: "زر متابعة التسوق", type: "text" }, { key: "thankYouHome", label: "زر الرئيسية", type: "text" }
  ]}
];

function loadSiteContent(){
  try{ var saved = JSON.parse(localStorage.getItem("ao_site_content_v1") || "{}"); return Object.assign({}, DEFAULT_SITE_CONTENT, saved && typeof saved === "object" ? saved : {}); }
  catch(e){ return clone(DEFAULT_SITE_CONTENT); }
}
var SITE_CONTENT = loadSiteContent();
function persistSiteContent(){ try{ localStorage.setItem("ao_site_content_v1", JSON.stringify(SITE_CONTENT)); }catch(e){} }
function notifySiteContentChanged(){ if(typeof window.onSiteContentChanged === "function"){ try{ window.onSiteContentChanged(); }catch(e){ console.warn("Site content refresh:", e); } } }
function subscribeSiteContent(){
  if(!fbDb || window._aoSiteContentUnsub) return;
  try{
    window._aoSiteContentUnsub = fbDb.collection("siteSettings").doc("storefront").onSnapshot(function(snap){
      if(!snap.exists) return;
      var data = snap.data() || {};
      if(data.content && typeof data.content === "object"){
        SITE_CONTENT = Object.assign({}, DEFAULT_SITE_CONTENT, data.content);
        persistSiteContent(); notifySiteContentChanged();
      }
    }, function(err){ console.warn("Firebase site settings:", err); });
  }catch(e){ console.warn("Firebase site settings subscription:", e); }
}
function saveSiteContent(next){
  if(!fbDb || !fbUser) return Promise.reject(new Error("لازم تسجل دخول الأدمن، وكمان اتصال Firebase يكون شغال، عشان تحفظ التغييرات لكل الزوار."));
  var previous = SITE_CONTENT;
  var clean = {};
  Object.keys(DEFAULT_SITE_CONTENT).forEach(function(key){ clean[key] = next && next[key] != null ? String(next[key]) : DEFAULT_SITE_CONTENT[key]; });
  SITE_CONTENT = clean; persistSiteContent(); notifySiteContentChanged();
  return fbDb.collection("siteSettings").doc("storefront").set({ content: clean, updatedAt: new Date().toISOString(), updatedBy: fbUser.email || "" }, { merge: true }).catch(function(err){
    SITE_CONTENT = previous; persistSiteContent(); notifySiteContentChanged(); throw err;
  });
}
function persistStore(){
  try{
    localStorage.setItem("ao_categories_v2", JSON.stringify(CATEGORIES));
    localStorage.setItem("ao_products_v2", JSON.stringify(PRODUCTS));
  }catch(e){}
}

/* ---------- Firebase (Firestore + Auth) — project alwa-f93ad ---------- */
var FIREBASE_CONFIG = {
  apiKey: "AIzaSyBuHR7dl7ZmnZ2bjg47KvFBMXxJ6Ykx88g",
  authDomain: "alwa-f93ad.firebaseapp.com",
  projectId: "alwa-f93ad",
  storageBucket: "alwa-f93ad.firebasestorage.app",
  messagingSenderId: "60672156342",
  appId: "1:60672156342:web:814b4ce35ed2760e6e3c17",
  measurementId: "G-PB1N5P8HB0"
};
var fbDb = null, fbAuth = null, fbUser = null, fbSeedDone = false;
var fbProductsEmpty = false, fbCatsEmpty = false;
var knownProductIds = {}, knownCatNames = {};
var ORDERS_CACHE = null; // null = fall back to localStorage

function fbCatDocId(name){ return String(name || "cat").replace(/\//g, "-").slice(0, 200) || "cat"; }

function syncProductsToFirestore(){
  if(!fbDb || !fbUser) return;
  try{
    var batch = fbDb.batch(), col = fbDb.collection("products");
    PRODUCTS.forEach(function(p){
      var copy = clone(p); var id = copy.id; delete copy.id;
      batch.set(col.doc(String(id)), Object.assign({}, copy, { id: String(id) }));
    });
    Object.keys(knownProductIds).forEach(function(id){
      if(!PRODUCTS.some(function(p){ return String(p.id) === String(id); })) batch.delete(col.doc(String(id)));
    });
    batch.commit().catch(function(e){ console.warn("Firebase products sync:", e); });
  }catch(e){ console.warn("Firebase products sync:", e); }
}
function syncCategoriesToFirestore(){
  if(!fbDb || !fbUser) return;
  try{
    var batch = fbDb.batch(), col = fbDb.collection("categories");
    CATEGORIES.forEach(function(c, i){
      batch.set(col.doc(fbCatDocId(c.name)), { name: c.name, icon: c.icon || "👟", desc: c.desc || "", sort: i });
    });
    Object.keys(knownCatNames).forEach(function(n){
      if(!CATEGORIES.some(function(c){ return c.name === n; })) batch.delete(col.doc(fbCatDocId(n)));
    });
    batch.commit().catch(function(e){ console.warn("Firebase categories sync:", e); });
  }catch(e){ console.warn("Firebase categories sync:", e); }
}
function syncAllToFirestore(){ syncProductsToFirestore(); syncCategoriesToFirestore(); }
function resetStore(){ CATEGORIES = clone(DEFAULT_CATEGORIES); PRODUCTS = clone(DEFAULT_PRODUCTS); persistStore(); syncAllToFirestore(); }

function refreshStoreUI(){
  if(typeof window.route === "function"){ try{ window.route(true); }catch(e){} }
  if(typeof window.renderProductsAdmin === "function") window.renderProductsAdmin();
  if(typeof window.renderCatsAdmin === "function") window.renderCatsAdmin();
}

var ordersFirstSnap = true;
function subscribeOrders(){
  if(!fbDb || window._aoOrdersUnsub) return;
  try{
    window._aoOrdersUnsub = fbDb.collection("orders").onSnapshot(function(snap){
      var wasFirst = ordersFirstSnap; ordersFirstSnap = false;
      ORDERS_CACHE = snap.docs.map(function(d){ return d.data(); }).sort(function(a, b){ return new Date(b.date || 0) - new Date(a.date || 0); });
      try{ localStorage.setItem("ao_orders", JSON.stringify(ORDERS_CACHE)); }catch(e){}
      if(!wasFirst){
        snap.docChanges().forEach(function(ch){
          if(ch.type === "added"){
            try{ window.dispatchEvent(new CustomEvent("ao:new-order", { detail: ch.doc.data() })); }catch(e){}
          }
        });
      }
      if(typeof window.renderAdmin === "function") window.renderAdmin();
    }, function(err){ console.warn("Firebase orders:", err); });
  }catch(e){ console.warn("Firebase orders:", e); }
}

function initFirebase(){
  if(typeof firebase === "undefined"){ console.warn("Firebase SDK not loaded — using local storage fallback"); return; }
  try{
    if(!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    fbDb = firebase.firestore();
    fbAuth = firebase.auth();
    subscribeSiteContent();
  }catch(e){ console.warn("Firebase init failed, using local fallback:", e); fbDb = null; fbAuth = null; return; }
  fbAuth.onAuthStateChanged(function(user){
    fbUser = user || null;
    window.AO_ADMIN_USER = fbUser;
    if(fbUser){
      subscribeOrders();
      if((fbProductsEmpty || fbCatsEmpty) && !fbSeedDone){ fbSeedDone = true; syncAllToFirestore(); }
    } else {
      if(window._aoOrdersUnsub){ try{ window._aoOrdersUnsub(); }catch(e){} window._aoOrdersUnsub = null; }
      ORDERS_CACHE = null;
    }
    if(typeof window.onAdminAuthChange === "function") window.onAdminAuthChange(fbUser);
    else if(fbUser && typeof window.renderAllAdmin === "function") window.renderAllAdmin();
  });
  try{
    fbDb.collection("products").onSnapshot(function(snap){
      fbProductsEmpty = snap.empty;
      if(snap.empty){ if(fbUser && !fbSeedDone){ fbSeedDone = true; syncAllToFirestore(); } return; }
      knownProductIds = {};
      snap.docs.forEach(function(d){ knownProductIds[d.id] = true; });
      PRODUCTS = snap.docs.map(function(d){
        var data = d.data();
        return Object.assign({}, data, { id: (data.id != null ? String(data.id) : d.id) });
      });
      persistStore(); refreshStoreUI();
    }, function(err){ console.warn("Firebase products:", err); });
    fbDb.collection("categories").onSnapshot(function(snap){
      fbCatsEmpty = snap.empty;
      if(snap.empty){ if(fbUser && !fbSeedDone){ fbSeedDone = true; syncAllToFirestore(); } return; }
      knownCatNames = {};
      snap.docs.forEach(function(d){ var n = d.data().name; if(n) knownCatNames[n] = true; });
      CATEGORIES = snap.docs.map(function(d){ return d.data(); })
        .sort(function(a, b){ return (a.sort || 0) - (b.sort || 0); })
        .map(function(c){ return { name: c.name, icon: c.icon || "👟", desc: c.desc || "" }; });
      persistStore(); refreshStoreUI();
    }, function(err){ console.warn("Firebase categories:", err); });
  }catch(e){ console.warn("Firebase subscribe:", e); }
}

/* ---------- Orders ---------- */
function getOrders(){
  if(ORDERS_CACHE) return ORDERS_CACHE;
  try{ return JSON.parse(localStorage.getItem("ao_orders") || "[]"); }catch(e){ return []; }
}
var PUSH_TOPIC = "ao-always-original-orders-9f3k7x2q";
function publishOrderPush(o){
  try{
    var cust = (o.customer && o.customer.name) || "عميل جديد";
    var item = (o.items && o.items[0] && o.items[0].name) || "منتج AO";
    var total = Number(o.total || 0).toLocaleString("en-US") + " ج.م";
    var msg = "🧾 أوردر جديد " + (o.no || "") + "\n" + cust + " • " + item + " • " + total + "\nافتح لوحة الأدمن تشوف الطلب";
    try{
      fetch("/api/order-push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: PUSH_TOPIC, title: "🧾 أوردر جديد " + (o.no || ""), message: msg }) }).catch(function(){});
    }catch(e){}
  }catch(e){}
}
function saveOrder(o){
  publishOrderPush(o);
  // Always save locally first so the admin panel shows it on this device even if
  // Firestore rules deny the write (rules must be enabled in Firebase Console).
  try{ var all0 = getOrders(); all0.unshift(o); localStorage.setItem("ao_orders", JSON.stringify(all0)); }catch(e){}
  if(fbDb){
    fbDb.collection("orders").add(Object.assign({}, o, { createdAt: new Date().toISOString() }))
      .catch(function(e){ console.warn("Firebase order save failed (saved locally):", e); })
      .finally(function(){ if(typeof window.renderAdmin === "function") window.renderAdmin(); });
    return;
  }
  if(typeof window.renderAdmin === "function") window.renderAdmin();
}
function setOrderStatus(no, st){
  var all = getOrders().map(function(o){ return o.no === no ? Object.assign({}, o, { status: st }) : o; });
  if(ORDERS_CACHE) ORDERS_CACHE = all;
  try{ localStorage.setItem("ao_orders", JSON.stringify(all)); }catch(e){}
  if(fbDb){
    fbDb.collection("orders").where("no", "==", no).get().then(function(snap){
      var b = fbDb.batch(); snap.forEach(function(d){ b.update(d.ref, { status: st }); }); return b.commit();
    }).catch(function(e){ console.warn("Firebase order status:", e); });
  }
  if(typeof window.renderAdmin === "function") window.renderAdmin();
}
function deleteOrder(no){
  var all = getOrders().filter(function(o){ return o.no !== no; });
  if(ORDERS_CACHE) ORDERS_CACHE = all;
  try{ localStorage.setItem("ao_orders", JSON.stringify(all)); }catch(e){}
  if(fbDb){
    fbDb.collection("orders").where("no", "==", no).get().then(function(snap){
      var b = fbDb.batch(); snap.forEach(function(d){ b.delete(d.ref); }); return b.commit();
    }).catch(function(e){ console.warn("Firebase order delete:", e); });
  }
}
function clearAllOrders(){
  try{ localStorage.removeItem("ao_orders"); }catch(e){}
  ORDERS_CACHE = [];
  if(fbDb){
    fbDb.collection("orders").get().then(function(snap){
      var b = fbDb.batch(); snap.forEach(function(d){ b.delete(d.ref); }); return b.commit();
    }).catch(function(e){ console.warn("Firebase clear orders:", e); });
  }
  if(typeof window.renderAdmin === "function") window.renderAdmin();
}
function nextOrderNo(){
  return "AO-" + Date.now().toString().slice(-6);
}
function recordOrder(product, size){
  var price = 0;
  if(product && Array.isArray(product.variants) && product.variants.length){
    var v = product.variants.filter(function(x){ return String(x.name) === String(size); })[0];
    if(v) price = v.price;
  }
  if(!price) price = (product && product.price) || 0;
  var o = {
    no: nextOrderNo(),
    date: new Date().toISOString(),
    status: "جديد",
    items: [{ name: (product && product.name) || "منتج AO", size: size || "", qty: 1, price: price }],
    ship: 0,
    total: price,
    payMethod: "عند الاستلام",
    customer: { name: "", phone: "", city: "جميع المحافظات", address: "" }
  };
  saveOrder(o);
  return o;
}

function createAdminViaREST(email, password){
  return fetch("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + FIREBASE_CONFIG.apiKey, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email, password: password, returnSecureToken: true })
  }).then(function(r){
    return r.json().catch(function(){ return {}; }).then(function(d){
      if(!r.ok){ var err = new Error((d && d.error && d.error.message) || "Firebase رفض إنشاء الحساب"); err.code = (d && d.error && d.error.message) || ""; throw err; }
      return { uid: d.localId, email: email };
    });
  });
}
function createAdminUser(email, password){
  if(typeof firebase === "undefined" || !fbAuth) return Promise.reject(new Error("Firebase Auth غير مهيأ بعد — اتأكد إن النت شغال وإن Email/Password مفعّل"));
  var secondary = null;
  function cleanup(){ try{ if(secondary){ var p = secondary.delete(); if(p && p.catch) p.catch(function(){}); } }catch(e){} }
  try{
    secondary = firebase.initializeApp(FIREBASE_CONFIG, "ao-admin-create-" + Date.now());
    var auth2 = secondary.auth();
    return auth2.createUserWithEmailAndPassword(email, password).then(function(cred){
      var uid = cred && cred.user ? cred.user.uid : "";
      return auth2.signOut().catch(function(){}).then(function(){
        cleanup();
        if(fbDb && uid){
          fbDb.collection("admins").doc(String(uid)).set({ email: email, createdAt: new Date().toISOString(), createdBy: (fbUser && fbUser.email) || "" }).catch(function(){});
        }
        return { uid: uid, email: email };
      });
    }).catch(function(err){
      cleanup();
      return createAdminViaREST(email, password).catch(function(){ throw err; });
    });
  }catch(e){
    return createAdminViaREST(email, password);
  }
}

/* ---------- Web Push (FCM) — إشعارات حتى لو الموقع مقفول ---------- */
// ⚠️ املأ مفتاح VAPID من Firebase Console ← Project settings ← Cloud Messaging ← Web Push certificates ← Generate key pair
var VAPID_KEY = "BNk-2CQW-LhEw83u_kOazwOrZtj3uQJG0GSsuY5xXjbkSXIXTeQuZSW6o-x_zcgmwiJqXO6qRb7PsbiT-ARRMqk";
function savePushToken(token){
  try{ localStorage.setItem("ao_push_token", token); }catch(e){}
  if(fbDb && token){
    var docId = String(token).replace(/\//g, "_").slice(0, 400);
    fbDb.collection("pushTokens").doc(docId).set({ token: token, updatedAt: new Date().toISOString(), userAgent: navigator.userAgent || "" }).catch(function(e){ console.warn("push token save:", e); });
  }
}
function registerPushNotifications(){
  if(!VAPID_KEY) return Promise.reject(new Error("VAPID_NOT_SET"));
  if(typeof firebase === "undefined" || !firebase.messaging) return Promise.reject(new Error("Firebase Messaging غير محمّل"));
  if(!("serviceWorker" in navigator) || !("Notification" in window)) return Promise.reject(new Error("المتصفح ده ما بيدعمش Web Push"));
  var messaging = null;
  try{ messaging = firebase.messaging(); }catch(e){ return Promise.reject(e); }
  try{
    messaging.onMessage(function(payload){
      try{ window.dispatchEvent(new CustomEvent("ao:push-message", { detail: payload })); }catch(e){}
    });
  }catch(e){}
  return Notification.requestPermission().then(function(perm){
    if(perm !== "granted") throw new Error("PERMISSION_" + perm.toUpperCase());
    return navigator.serviceWorker.register("/firebase-messaging-sw.js").then(function(reg){
      return messaging.getToken({ vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
    }).then(function(token){
      if(!token) throw new Error("ما وصلش توكن من Firebase");
      savePushToken(token);
      return token;
    });
  });
}

window.AOStore = {
  getSiteContent: function(){ return clone(SITE_CONTENT); },
  getSiteContentValue: function(key){ return SITE_CONTENT[key] == null ? (DEFAULT_SITE_CONTENT[key] || "") : String(SITE_CONTENT[key]); },
  getSiteContentGroups: function(){ return clone(SITE_CONTENT_GROUPS); },
  getDefaultSiteContent: function(){ return clone(DEFAULT_SITE_CONTENT); },
  setSiteContent: saveSiteContent,
  getCategories: function(){ return CATEGORIES; },
  getProducts: function(){ return PRODUCTS; },
  setCategories: function(v){ CATEGORIES = v; persistStore(); syncCategoriesToFirestore(); },
  setProducts: function(v){ PRODUCTS = v; persistStore(); syncProductsToFirestore(); },
  resetStore: resetStore,
  DEFAULT_CATEGORIES: DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS: DEFAULT_PRODUCTS,
  getOrders: getOrders,
  saveOrder: saveOrder,
  recordOrder: recordOrder,
  saveCustomerOrder: function(order){
    var o = Object.assign({}, order);
    if(!o.no) o.no = nextOrderNo();
    if(!o.date) o.date = new Date().toISOString();
    if(!o.status) o.status = "جديد";
    if(!o.payMethod) o.payMethod = "عند الاستلام";
    saveOrder(o);
    return o;
  },
  setOrderStatus: setOrderStatus,
  deleteOrder: deleteOrder,
  clearAllOrders: clearAllOrders,
  isAdmin: function(){ return !!fbUser; },
  signIn: function(e, p){ return fbAuth ? fbAuth.signInWithEmailAndPassword(e, p) : Promise.reject(new Error("Firebase Auth غير مهيأ بعد")); },
  signOut: function(){ return fbAuth ? fbAuth.signOut() : Promise.resolve(); },
  createAdminUser: createAdminUser,
  registerPushNotifications: registerPushNotifications,
  pushTopic: PUSH_TOPIC,
  hasPushKey: function(){ return !!VAPID_KEY; },
  pushToken: function(){ try{ return localStorage.getItem("ao_push_token") || ""; }catch(e){ return ""; } },
  firebaseConfig: FIREBASE_CONFIG
};
window.getOrders = getOrders;
window.setOrderStatus = setOrderStatus;
window.clearAllOrders = clearAllOrders;

initFirebase();
})();
