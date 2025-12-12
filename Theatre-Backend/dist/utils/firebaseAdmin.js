"use strict";
// import admin, { ServiceAccount } from "firebase-admin";
// const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT as string);
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert(serviceAccount as ServiceAccount),
//   });
// }
// export const messaging = admin.messaging();
const firebase_admin_1 = __importDefault(require("firebase-admin"));
let serviceAccount = {};
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
        serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    }
    catch (error) {
        console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT:", error);
    }
}
else {
    console.warn("FIREBASE_SERVICE_ACCOUNT not provided — skipping Firebase admin initialization");
}
// Initialize Firebase Admin only if it hasn't been already and serviceAccount is valid
if (!firebase_admin_1.default.apps.length && serviceAccount.projectId) {
    firebase_admin_1.default.initializeApp({
        credential: firebase_admin_1.default.credential.cert(serviceAccount),
    });
}
exports.default = firebase_admin_1.default;
