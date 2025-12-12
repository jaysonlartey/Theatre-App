// import admin, { ServiceAccount } from "firebase-admin";
// const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT as string);

// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert(serviceAccount as ServiceAccount),
//   });
// }

// export const messaging = admin.messaging();
import admin, { ServiceAccount } from "firebase-admin";

let serviceAccount: ServiceAccount = {} as ServiceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch (error) {
    console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT:", error);
  }
} else {
  console.warn("FIREBASE_SERVICE_ACCOUNT not provided — skipping Firebase admin initialization");
}

// Initialize Firebase Admin only if it hasn't been already and serviceAccount is valid
if (!admin.apps.length && serviceAccount.projectId) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default admin;
