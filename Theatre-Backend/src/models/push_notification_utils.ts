// push_notification_utils.ts
import { getCollection as getShowsCollection } from "./showModelMondoDb";
import { getCollection as getUsersCollection } from "./userModelMongoDb";
import { getCollection as getTransactionsCollection } from "./transactionsModel";

 import admin from "../utils/firebaseAdmin";
 
// Get shows starting at a specific time (±10 mins)
export async function getShowsStartingAt(targetTime: Date) {
  const start = new Date(targetTime.getTime() - 10 * 60 * 1000);
  const end = new Date(targetTime.getTime() + 10 * 60 * 1000);

  const collection = getShowsCollection();
  return await collection.find({ startDate: { $gte: start, $lte: end } }).toArray();
}

// Get users by show ID who purchased tickets
export async function getUsersByShowId(showId: string) {
  const transactions = getTransactionsCollection();
  const users = getUsersCollection();

  const tickets = await transactions.find({ showId }).toArray();
  const emails = tickets.map(t => t.email);

  const usersWithFCM = await users.find({ email: { $in: emails }, fcmToken: { $exists: true } }).toArray();
  return usersWithFCM.map(u => ({ email: u.email, fcmToken: u.fcmToken }));
}

// Send push notification using Firebase Admin

export const sendShowReminder = async (token: string, title: string, time: string) => {
  const message = {
    notification: {
      title: `🎭 ${title}`,
      body: `Starts at ${time}! Don't miss it.`,
    },
    token,
  };

  try {
    const response = await admin.messaging().send(message);
    console.log("Push notification sent:", response);
  } catch (error) {
    console.error("Error sending push notification:", error);
    throw error;
  }
};

// Save FCM token to user's profile
export async function saveFCMToken(email: string, token: string) {
  const users = getUsersCollection();
  await users.updateOne(
    { email },
    { $set: { fcmToken: token } },
    { upsert: false }
  );
}
