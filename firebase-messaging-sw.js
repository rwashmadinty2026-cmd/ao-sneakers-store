/* Always Original — Firebase Cloud Messaging background handler.
   لازم الملف ده يبقى في جذر الموقع /firebase-messaging-sw.js عشان المتصفح يسجّله. */
importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBuHR7dl7ZmnZ2bjg47KvFBMXxJ6Ykx88g",
  authDomain: "alwa-f93ad.firebaseapp.com",
  projectId: "alwa-f93ad",
  storageBucket: "alwa-f93ad.firebasestorage.app",
  messagingSenderId: "60672156342",
  appId: "1:60672156342:web:814b4ce35ed2760e6e3c17"
});

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  var data = payload.data || {};
  var notif = payload.notification || {};
  var title = notif.title || data.title || "🧾 أوردر جديد — Always Original";
  var body = notif.body || data.body || "وصلك طلب جديد من المتجر، افتح لوحة التحكم تشوفه.";
  self.registration.showNotification(title, {
    body: body,
    icon: "/favicon.png",
    badge: "/favicon.png",
    tag: data.tag || "ao-new-order",
    data: { link: data.link || "https://always-original.vercel.app/admin" }
  });
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var link = (event.notification.data && event.notification.data.link) || "https://always-original.vercel.app/admin";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url.indexOf("always-original.vercel.app") > -1 && "focus" in c) {
          c.navigate(link);
          return c.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(link);
    })
  );
});
