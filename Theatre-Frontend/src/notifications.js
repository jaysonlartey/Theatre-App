import { messaging, getToken } from "./firebase";

const VAPID_KEY = "BKnw83bT5lv0O2DyyFf_AdgrBY_zYXCZVPnyDBcE1qowj1gKWU8wXJebZsBSml-sh9QjnOow0WM4UVgmvflQw2o"; 

export const requestNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      const token = await getToken(messaging, { vapidKey: VAPID_KEY });
      console.log("Push token:", token);

      const userEmail = localStorage.getItem("userEmail"); 
      if (token && userEmail) {
        await fetch("https://jactheatrebackend.onrender.com/save-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: userEmail, token }),
        });
        console.log("Token sent to backend");
      }

      return token;
    } else {
      console.warn("Permission denied for notifications");
    }
  } catch (err) {
    console.error("Error getting FCM token", err);
  }
};
