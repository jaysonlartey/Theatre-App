// public/firebase-messaging-sw.js
/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAZPNHHrlIEWCrDY9VMlYFMEMiLYKhqmg0",
  authDomain: "jacticketingwebsite-5f7f0.firebaseapp.com",
  projectId: "jacticketingwebsite-5f7f0",
  storageBucket: "jacticketingwebsite-5f7f0.firebasestorage.app",
  messagingSenderId: "854387202097",
  appId: "1:854387202097:web:8fff13deb9e653060fdd10",
  measurementId: "G-Y0SX51NMTK"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log("[firebase-messaging-sw.js] Background message received:", payload);
  const { title, body } = payload.notification;
  self.registration.showNotification(title, {
    body,
    icon: "/logo192.png",
  });
});
