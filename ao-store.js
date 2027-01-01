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
  {id:"adidas-advantage", name:"Adidas Advantage Original", brand:"Adidas", category:"Running", cat:"Running", price:3100, oldPrice:3600, old:3600, image:U("photo-1560769629-975ec94e6a86"), sizes:[40,41,42,43], badge:"وصل حديثاً", colorway:"Black / Gold Edition", desc:"إصدار Advantage الأصلي بالعلبة — مظهر نظيف وبسيط يناسب كل إطلالاتك. متوفر الآن لدى Always Original في الهرم، جيزة."}
];

function clone(v){ try{ return JSON.parse(JSON.stringify(v)); }catch(e){ return v; } }
function loadStoreList(key, fallback){
  try{ var v = JSON.parse(localStorage.getItem(key) || "null"); return (Array.isArray(v) && v.length) ? v : clone(fallback); }
  catch(e){ return clone(fallback); }
}
var CATEGORIES = loadStoreList("ao_categories_v2", DEFAULT_CATEGORIES);
var PRODUCTS = loadStoreList("ao_products_v2", DEFAULT_PRODUCTS);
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
