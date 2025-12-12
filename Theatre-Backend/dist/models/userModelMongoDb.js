"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.dbName = exports.getUserByEmail = exports.getUserByUsername = exports.saveFCMToken = exports.updateUserProfile = exports.updateUserPassword = exports.close = exports.dropCollection = exports.getCollection = exports.isUsernameUnique = exports.deleteUser = exports.replaceUser = exports.getAllUserInformation = exports.getSingleUserDetails = exports.addUser = exports.initialize = void 0;
const mongodb_1 = require("mongodb");
const validateUtils = __importStar(require("./validateUtils"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const DatabaseError_1 = __importDefault(require("./DatabaseError"));
const InvalidInputError_1 = __importDefault(require("./InvalidInputError"));
const pino_1 = __importDefault(require("pino"));
const logger = (0, pino_1.default)();
const dbName = "user_db";
exports.dbName = dbName;
let client;
let usersCollection;
/**
 * Initializes the MongoDB connection, creates or resets the users collection,
 * and ensures a userId counter for auto-increment.
 */
function initialize(name, resetFlag, url) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            client = new mongodb_1.MongoClient(url);
            yield client.connect();
            logger.info("Connected to MongoDB");
            const db = client.db(name);
            const collections = yield db.listCollections({ name: "users" }).toArray();
            if (resetFlag && collections.length > 0) {
                yield db.collection("users").drop();
                logger.info("Dropped existing users collection");
            }
            else if (collections.length === 0) {
                yield db.createCollection("users", { collation: { locale: "en", strength: 1 } });
                logger.info("Created users collection with collation");
            }
            usersCollection = db.collection("users");
            // ensure counter for generating user IDs
            const counters = db.collection("counters");
            const exists = yield counters.findOne({ _id: "userId" });
            if (!exists) {
                yield counters.insertOne({ _id: "userId", sequence_value: 100000 });
                logger.info("Seeded userId counter starting at 100000");
            }
        }
        catch (err) {
            if (err instanceof mongodb_1.MongoError) {
                logger.error("MongoDB error:", err.message);
            }
            else {
                logger.error("Unexpected initialization error:", err);
                throw err;
            }
        }
    });
}
exports.initialize = initialize;
/**
 * Atomically increments and returns the next user ID.
 */
function getNextUserId() {
    return __awaiter(this, void 0, void 0, function* () {
        const countersCollection = client.db(dbName).collection("counters");
        const exists = yield countersCollection.findOne({ _id: "userId" });
        console.log("Does counter exist before update?", exists);
        const result = yield countersCollection.findOneAndUpdate({ _id: "userId" }, {
            $inc: { sequence_value: 1 },
        }, {
            returnDocument: mongodb_1.ReturnDocument.AFTER,
            upsert: true,
        });
        console.log("Counter update result:", result);
        const updatedCounter = result;
        if (!updatedCounter) {
            console.error("result.value is null or undefined:", result);
            throw new DatabaseError_1.default("Failed to get next user ID (null value).");
        }
        if (typeof updatedCounter.sequence_value !== "number") {
            console.error("sequence_value is not a number:", updatedCounter.sequence_value);
            throw new DatabaseError_1.default("Invalid user ID type.");
        }
        return updatedCounter.sequence_value;
    });
}
/**
 * Adds a new user after validation and returns the created record.
 */
function addUser(firstName, lastName, username, phoneNumber, password, email, role = "user") {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        try {
            yield isUsernameUnique(username);
            validateUtils.isNameValid(firstName);
            validateUtils.isNameValid(lastName);
            validateUtils.isPhoneNumberValid(phoneNumber);
            validateUtils.isPasswordValid(password);
            validateUtils.isEmailValid(email);
            const hashed = yield bcryptjs_1.default.hash(password, 10);
            const id = yield getNextUserId();
            const newUser = {
                id,
                firstName,
                lastName,
                username,
                phoneNumber,
                password: hashed,
                email,
                role,
            };
            yield usersCollection.insertOne(newUser);
            logger.info(`Inserted new user ${username} with id ${id}`);
            return newUser;
        }
        catch (err) {
            logger.error("Error adding user:", err);
            if (err instanceof InvalidInputError_1.default)
                throw err;
            if (err instanceof mongodb_1.MongoError)
                throw new DatabaseError_1.default(err.message);
            throw new DatabaseError_1.default(`Unexpected error: ${err}`);
        }
    });
}
exports.addUser = addUser;
/**
 * Retrieves a user by email.
 */
function getSingleUserDetails(email) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        try {
            const u = yield usersCollection.findOne({ email: email.toLowerCase() });
            return u;
        }
        catch (err) {
            logger.error("Error fetching user details:", err);
            throw new DatabaseError_1.default("Failed to retrieve user");
        }
    });
}
exports.getSingleUserDetails = getSingleUserDetails;
/**
 * Returns all users in the collection.
 */
function getAllUserInformation() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        try {
            const all = yield usersCollection.find().toArray();
            return all;
        }
        catch (err) {
            logger.error("Error fetching all users:", err);
            throw new DatabaseError_1.default("Failed to list users");
        }
    });
}
exports.getAllUserInformation = getAllUserInformation;
/**
 * Updates a user's full record by original username.
 */
function replaceUser(originalUsername, newFirstName, newLastName, newUsername, newPhoneNumber, newPassword, newEmail, newRole) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        try {
            const existing = yield usersCollection.findOne({ username: originalUsername });
            if (!existing)
                throw new DatabaseError_1.default(`User ${originalUsername} not found`);
            validateUtils.isNameValid(newFirstName);
            validateUtils.isNameValid(newLastName);
            if (originalUsername !== newUsername) {
                yield isUsernameUnique(newUsername, originalUsername);
            }
            validateUtils.isPhoneNumberValid(newPhoneNumber);
            validateUtils.isPasswordValid(newPassword);
            validateUtils.isEmailValid(newEmail);
            const updated = {
                firstName: newFirstName,
                lastName: newLastName,
                username: newUsername,
                phoneNumber: newPhoneNumber,
                password: yield bcryptjs_1.default.hash(newPassword, 10),
                email: newEmail,
                role: newRole,
            };
            const res = yield usersCollection.updateOne({ username: originalUsername }, { $set: updated });
            console.log("Update result:", res);
            if (res.modifiedCount === 1) {
                return true;
            }
            else {
                throw new DatabaseError_1.default(`Failed to update user: ${originalUsername}`);
            }
        }
        catch (err) {
            logger.error("Error replacing user:", err);
            if (err instanceof InvalidInputError_1.default)
                throw err;
            throw new DatabaseError_1.default("Failed to replace user");
        }
    });
}
exports.replaceUser = replaceUser;
/**
 * Deletes a user by username.
 */
function deleteUser(usernameToDelete) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        try {
            const res = yield usersCollection.deleteOne({ username: usernameToDelete });
            return res.deletedCount === 1;
        }
        catch (err) {
            logger.error("Error deleting user:", err);
            throw new DatabaseError_1.default("Failed to delete user");
        }
    });
}
exports.deleteUser = deleteUser;
/**
 * Checks uniqueness of a username, throws if already exists.
 */
function isUsernameUnique(username, excludeUsername) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        let query = { username };
        if (excludeUsername) {
            query = {
                username: username,
            };
        }
        const found = yield usersCollection.findOne({ username });
        if (found && found.username !== excludeUsername) {
            throw new InvalidInputError_1.default(`Username ${username} is already taken`);
        }
        return true;
    });
}
exports.isUsernameUnique = isUsernameUnique;
function getCollection() {
    if (!usersCollection)
        throw new DatabaseError_1.default("Users collection not initialized");
    return usersCollection;
}
exports.getCollection = getCollection;
function dropCollection() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        yield usersCollection.drop();
        usersCollection = null;
    });
}
exports.dropCollection = dropCollection;
function close() {
    if (client)
        client.close();
}
exports.close = close;
/**
 * Updates a user's password by email.
 */
function updateUserPassword(email, hashedPassword) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        const res = yield usersCollection.updateOne({ email: email.toLowerCase() }, { $set: { password: hashedPassword } });
        if (res.modifiedCount === 0)
            throw new DatabaseError_1.default("Password update failed");
        logger.info(`Password updated for ${email}`);
    });
}
exports.updateUserPassword = updateUserPassword;
/**
 * Updates partial user profile fields like phoneNumber or role.
 */
function updateUserProfile(email, updates) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        const res = yield usersCollection.updateOne({ email: email.toLowerCase() }, { $set: updates });
        if (res.modifiedCount === 0)
            throw new DatabaseError_1.default("Profile update failed");
        logger.info(`Profile updated for ${email}`);
    });
}
exports.updateUserProfile = updateUserProfile;
/**
 * Saves an FCM token for push notifications.
 */
function saveFCMToken(email, token) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        const res = yield usersCollection.updateOne({ email: email.toLowerCase() }, { $set: { fcmToken: token } });
        if (res.modifiedCount === 0)
            throw new DatabaseError_1.default("FCM token save failed");
        logger.info(`Saved FCM token for ${email}`);
    });
}
exports.saveFCMToken = saveFCMToken;
function getUserByUsername(username) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        try {
            // look up _by_ username instead of email
            return yield usersCollection.findOne({ username });
        }
        catch (err) {
            logger.error("Error fetching user details:", err);
            throw new DatabaseError_1.default("Failed to retrieve user");
        }
    });
}
exports.getUserByUsername = getUserByUsername;
function getUserByEmail(email) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!usersCollection)
            throw new DatabaseError_1.default("Users collection not initialized");
        try {
            return yield usersCollection.findOne({ email }, { collation: { locale: "en", strength: 2 } } // Case-insensitive match
            );
        }
        catch (err) {
            logger.error("Error fetching user by email:", err);
            throw new DatabaseError_1.default("Failed to retrieve user by email");
        }
    });
}
exports.getUserByEmail = getUserByEmail;
