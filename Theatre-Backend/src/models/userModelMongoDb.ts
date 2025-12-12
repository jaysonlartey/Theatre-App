import { MongoError, Db, MongoClient, Collection, ReturnDocument } from "mongodb";
import * as validateUtils from "./validateUtils";
import bcrypt from "bcryptjs";
import DatabaseError from "./DatabaseError";
import InvalidInputError from "./InvalidInputError";
import pino from "pino";

const logger = pino();
const dbName = "user_db";
let client: MongoClient;
let usersCollection: Collection<User> | null;

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  phoneNumber: string;
  password: string;
  email: string;
  verified?: boolean;
  verificationToken?: string | null;
  role?: "admin" | "ticket_person" | "user" | "";
  fcmToken?: string;
  reminderOptIn?: boolean;
  announcementsOptIn?: boolean;
}

interface Counter {
  _id: string;
  sequence_value: number;
}

/**
 * Initializes the MongoDB connection, creates or resets the users collection,
 * and ensures a userId counter for auto-increment.
 */
export async function initialize(
  name: string,
  resetFlag: boolean,
  url: string
): Promise<void> {
  try {
    client = new MongoClient(url);
    await client.connect();
    logger.info("Connected to MongoDB");

    const db: Db = client.db(name);
    const collections = await db.listCollections({ name: "users" }).toArray();

    if (resetFlag && collections.length > 0) {
      await db.collection("users").drop();
      logger.info("Dropped existing users collection");
    } else if (collections.length === 0) {
      await db.createCollection("users", { collation: { locale: "en", strength: 1 } });
      logger.info("Created users collection with collation");
    }

    usersCollection = db.collection<User>("users");

    // ensure counter for generating user IDs
    const counters = db.collection<Counter>("counters");
    const exists = await counters.findOne({ _id: "userId" });
    if (!exists) {
      await counters.insertOne({ _id: "userId", sequence_value: 100000 });
      logger.info("Seeded userId counter starting at 100000");
    }
  } catch (err) {
    if (err instanceof MongoError) {
      logger.error("MongoDB error:", err.message);
    } else {
      logger.error("Unexpected initialization error:", err);
      throw err;
    }
  }
}

/**
 * Atomically increments and returns the next user ID.
 */
async function getNextUserId(): Promise<number> {
  const countersCollection = client.db(dbName).collection<Counter>("counters");

  const exists = await countersCollection.findOne({ _id: "userId" });
  console.log("Does counter exist before update?", exists);

  const result: any = await countersCollection.findOneAndUpdate(
    { _id: "userId" },
    {
      $inc: { sequence_value: 1 },
    },
    {
      returnDocument: ReturnDocument.AFTER,
      upsert: true,
    }
  );

  console.log("Counter update result:", result);

  const updatedCounter = result;

  if (!updatedCounter) {
    console.error("result.value is null or undefined:", result);
    throw new DatabaseError("Failed to get next user ID (null value).");
  }

  if (typeof updatedCounter.sequence_value !== "number") {
    console.error("sequence_value is not a number:", updatedCounter.sequence_value);
    throw new DatabaseError("Invalid user ID type.");
  }

  return updatedCounter.sequence_value;
}

/**
 * Adds a new user after validation and returns the created record.
 */
export async function addUser(
  firstName: string,
  lastName: string,
  username: string,
  phoneNumber: string,
  password: string,
  email: string,
  role: "admin" | "ticket_person" | "user" = "user"
): Promise<User> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  try {
    await isUsernameUnique(username);
    validateUtils.isNameValid(firstName);
    validateUtils.isNameValid(lastName);
    validateUtils.isPhoneNumberValid(phoneNumber);
    validateUtils.isPasswordValid(password);
    validateUtils.isEmailValid(email);

    const hashed = await bcrypt.hash(password, 10);
    const id = await getNextUserId();

    const newUser: User = {
      id,
      firstName,
      lastName,
      username,
      phoneNumber,
      password: hashed,
      email,
      role,
    };

    await usersCollection.insertOne(newUser);
    logger.info(`Inserted new user ${username} with id ${id}`);
    return newUser;
  } catch (err) {
    logger.error("Error adding user:", err);
    if (err instanceof InvalidInputError) throw err;
    if (err instanceof MongoError) throw new DatabaseError(err.message);
    throw new DatabaseError(`Unexpected error: ${err}`);
  }
}

/**
 * Retrieves a user by email.
 */
export async function getSingleUserDetails(email: string): Promise<User | null> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  try {
    const u = await usersCollection.findOne<User>({ email: email.toLowerCase() });
    return u;
  } catch (err) {
    logger.error("Error fetching user details:", err);
    throw new DatabaseError("Failed to retrieve user");
  }
}

/**
 * Returns all users in the collection.
 */
export async function getAllUserInformation(): Promise<User[]> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  try {
    const all = await usersCollection.find().toArray();
    return all;
  } catch (err) {
    logger.error("Error fetching all users:", err);
    throw new DatabaseError("Failed to list users");
  }
}

/**
 * Updates a user's full record by original username.
 */
export async function replaceUser(
  originalUsername: string,
  newFirstName: string,
  newLastName: string,
  newUsername: string,
  newPhoneNumber: string,
  newPassword: string,
  newEmail: string,
  newRole: "admin" | "ticket_person" | "user"
): Promise<boolean> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  try {
    const existing = await usersCollection.findOne({ username: originalUsername });
    if (!existing) throw new DatabaseError(`User ${originalUsername} not found`);

    validateUtils.isNameValid(newFirstName);
    validateUtils.isNameValid(newLastName);
    if (originalUsername !== newUsername) {
      await isUsernameUnique(newUsername, originalUsername);
    }
    validateUtils.isPhoneNumberValid(newPhoneNumber);
    validateUtils.isPasswordValid(newPassword);
    validateUtils.isEmailValid(newEmail);

    const updated: Partial<User> = {
      firstName: newFirstName,
      lastName: newLastName,
      username: newUsername,
      phoneNumber: newPhoneNumber,
      password: await bcrypt.hash(newPassword, 10),
      email: newEmail,
      role: newRole,
    };

    const res = await usersCollection.updateOne(
      { username: originalUsername },
      { $set: updated }
    );
    console.log("Update result:", res);

    if (res.modifiedCount === 1) {
      return true;
    } else {
      throw new DatabaseError(`Failed to update user: ${originalUsername}`);
    }
  } catch (err) {
    logger.error("Error replacing user:", err);
    if (err instanceof InvalidInputError) throw err;
    throw new DatabaseError("Failed to replace user");
  }
}

/**
 * Deletes a user by username.
 */
export async function deleteUser(usernameToDelete: string): Promise<boolean> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  try {
    const res = await usersCollection.deleteOne({ username: usernameToDelete });
    return res.deletedCount === 1;
  } catch (err) {
    logger.error("Error deleting user:", err);
    throw new DatabaseError("Failed to delete user");
  }
}

/**
 * Checks uniqueness of a username, throws if already exists.
 */
export async function isUsernameUnique(username: string, excludeUsername?: string): Promise<boolean> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  let query: any = { username };
  if (excludeUsername) {
    query = {
      username: username,
    };
  }
  const found = await usersCollection.findOne({ username });

  if (found && found.username !== excludeUsername) {
    throw new InvalidInputError(`Username ${username} is already taken`);
  }

  return true;
}

export function getCollection(): Collection<User> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  return usersCollection;
}

export async function dropCollection(): Promise<void> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  await usersCollection.drop();
  usersCollection = null;
}

export function close(): void {
  if (client) client.close();
}

/**
 * Updates a user's password by email.
 */
export async function updateUserPassword(email: string, hashedPassword: string): Promise<void> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  const res = await usersCollection.updateOne(
    { email: email.toLowerCase() },
    { $set: { password: hashedPassword } }
  );
  if (res.modifiedCount === 0) throw new DatabaseError("Password update failed");
  logger.info(`Password updated for ${email}`);
}

/**
 * Updates partial user profile fields like phoneNumber or role.
 */
export async function updateUserProfile(
  email: string,
  updates: { phoneNumber?: string; role?: "admin" | "ticket_person" | "user" }
): Promise<void> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  const res = await usersCollection.updateOne(
    { email: email.toLowerCase() },
    { $set: updates }
  );
  if (res.modifiedCount === 0) throw new DatabaseError("Profile update failed");
  logger.info(`Profile updated for ${email}`);
}

/**
 * Saves an FCM token for push notifications.
 */
export async function saveFCMToken(email: string, token: string): Promise<void> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  const res = await usersCollection.updateOne(
    { email: email.toLowerCase() },
    { $set: { fcmToken: token } }
  );
  if (res.modifiedCount === 0) throw new DatabaseError("FCM token save failed");
  logger.info(`Saved FCM token for ${email}`);
}
export async function getUserByUsername(username: string): Promise<User | null> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  try {
    // look up _by_ username instead of email
    return await usersCollection.findOne<User>({ username });
  } catch (err) {
    logger.error("Error fetching user details:", err);
    throw new DatabaseError("Failed to retrieve user");
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  if (!usersCollection) throw new DatabaseError("Users collection not initialized");
  try {
    return await usersCollection.findOne<User>(
      { email },
      { collation: { locale: "en", strength: 2 } } // Case-insensitive match
    );
  } catch (err) {
    logger.error("Error fetching user by email:", err);
    throw new DatabaseError("Failed to retrieve user by email");
  }
}



export { dbName }