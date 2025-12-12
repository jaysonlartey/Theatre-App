import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAZPNHHrlIEWCrDY9VMlYFMEMiLYKhqmg0",
  authDomain: "jacticketingwebsite-5f7f0.firebaseapp.com",
  projectId: "jacticketingwebsite-5f7f0",
  storageBucket: "jacticketingwebsite-5f7f0.firebasestorage.app",
  messagingSenderId: "854387202097",
  appId: "1:854387202097:web:8fff13deb9e653060fdd10",
  measurementId: "G-Y0SX51NMTK"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export { messaging, getToken, onMessage };
