"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveFCMToken = exports.sendShowReminder = exports.getUsersByShowId = exports.getShowsStartingAt = void 0;
// push_notification_utils.ts
const showModelMondoDb_1 = require("./showModelMondoDb");
const userModelMongoDb_1 = require("./userModelMongoDb");
const transactionsModel_1 = require("./transactionsModel");
const firebaseAdmin_1 = __importDefault(require("../utils/firebaseAdmin"));
// Get shows starting at a specific time (±10 mins)
function getShowsStartingAt(targetTime) {
    return __awaiter(this, void 0, void 0, function* () {
        const start = new Date(targetTime.getTime() - 10 * 60 * 1000);
        const end = new Date(targetTime.getTime() + 10 * 60 * 1000);
        const collection = (0, showModelMondoDb_1.getCollection)();
        return yield collection.find({ startDate: { $gte: start, $lte: end } }).toArray();
    });
}
exports.getShowsStartingAt = getShowsStartingAt;
// Get users by show ID who purchased tickets
function getUsersByShowId(showId) {
    return __awaiter(this, void 0, void 0, function* () {
        const transactions = (0, transactionsModel_1.getCollection)();
        const users = (0, userModelMongoDb_1.getCollection)();
        const tickets = yield transactions.find({ showId }).toArray();
        const emails = tickets.map(t => t.email);
        const usersWithFCM = yield users.find({ email: { $in: emails }, fcmToken: { $exists: true } }).toArray();
        return usersWithFCM.map(u => ({ email: u.email, fcmToken: u.fcmToken }));
    });
}
exports.getUsersByShowId = getUsersByShowId;
// Send push notification using Firebase Admin
const sendShowReminder = (token, title, time) => __awaiter(void 0, void 0, void 0, function* () {
    const message = {
        notification: {
            title: `🎭 ${title}`,
            body: `Starts at ${time}! Don't miss it.`,
        },
        token,
    };
    try {
        const response = yield firebaseAdmin_1.default.messaging().send(message);
        console.log("Push notification sent:", response);
    }
    catch (error) {
        console.error("Error sending push notification:", error);
        throw error;
    }
});
exports.sendShowReminder = sendShowReminder;
// Save FCM token to user's profile
function saveFCMToken(email, token) {
    return __awaiter(this, void 0, void 0, function* () {
        const users = (0, userModelMongoDb_1.getCollection)();
        yield users.updateOne({ email }, { $set: { fcmToken: token } }, { upsert: false });
    });
}
exports.saveFCMToken = saveFCMToken;
