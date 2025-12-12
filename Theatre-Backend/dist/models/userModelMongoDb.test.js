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
Object.defineProperty(exports, "__esModule", { value: true });
const model = __importStar(require("../models/userModelMongoDb"));
const mongodb_memory_server_1 = require("mongodb-memory-server");
const vitest_1 = require("vitest");
const config_1 = require("vitest/config");
let mongod;
const db = "user_db_test";
(0, config_1.defineConfig)({
    test: {
        testTimeout: 5000,
    },
});
/* Data to be used to generate random users for testing */
// Note: Month is zero-based
const userData = [
    { id: 102345, firstName: "Alaa", lastName: "Kirdi", username: "alaakd", password: "helloK26!?", email: "alaakd@gmail.com", role: "user" },
    { id: 607890, firstName: "Ali", lastName: "Kw", username: "ali67", password: "helhhhloK26!?", email: "aliktd@gmail.com", role: "ticket_person" },
    { id: 100234, firstName: "Alwa", lastName: "Kjj", username: "aljji", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "admin" },
    { id: 101234, firstName: "Ala", lastName: "Kjj", username: "sdfg", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "user" },
    { id: 130456, firstName: "Al", lastName: "Kjj", username: "rty", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "ticket_person" },
    { id: 140567, firstName: "Awa", lastName: "Kjj", username: "12", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "admin" },
    { id: 156078, firstName: "Aa", lastName: "Kjj", username: "13", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "user" },
    { id: 167089, firstName: "A", lastName: "Kjj", username: "111111111", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "ticket_person" },
    { id: 178090, firstName: "ou", lastName: "Kjj", username: "14", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "admin" },
    { id: 189001, firstName: "h", lastName: "Kjj", username: "usern", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "user" },
    { id: 190102, firstName: "er", lastName: "Kjj", username: "erftg", password: "hejjloK26!?", email: "aljjd@gmail.com", role: "ticket_person" },
    { id: 213450, firstName: "rita", lastName: "youssef", username: "riri", password: "Riricatu14!", email: "youssef.rita14@gmail.com", role: "admin" },
];
//Since a pokemon can only be added to the DB once, we have to splice from the array.
const generateUserData = () => userData.splice(Math.floor((Math.random() * userData.length)), 1)[0];
(0, vitest_1.beforeAll)(() => __awaiter(void 0, void 0, void 0, function* () {
    // This will create a new instance of "MongoMemoryServer" and automatically start it
    mongod = yield mongodb_memory_server_1.MongoMemoryServer.create();
    console.log("Mock Database started");
}));
(0, vitest_1.afterAll)(() => __awaiter(void 0, void 0, void 0, function* () {
    yield mongod.stop(); // Stop the MongoMemoryServer
    console.log("Mock Database stopped");
}));
// This should run before each test case
(0, vitest_1.beforeEach)(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const url = mongod.getUri();
        // Initializes the database with the dbName
        yield model.initialize(db, true, url);
    }
    catch (err) //unknown for safe error handling
     {
        if (err instanceof Error) {
            console.log(err.message);
        }
        else {
            console.log("An unknown error occurred.");
        }
    }
}));
// CRUD - C create
(0, vitest_1.test)("Adding a user to the database", () => __awaiter(void 0, void 0, void 0, function* () {
    // This generates some user data to add it to the db later on
    const newUser = generateUserData();
    // Adding the user to the db through the addUser function in userModelMongoDb
    yield model.addUser({
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        password: newUser.password,
        email: newUser.email,
        role: newUser.role,
    });
    // Retrieving all users from the database
    const cursor = yield model.getCollection().find();
    const result = yield cursor.toArray();
    // Testing:
    // Expect the result to be an array
    (0, vitest_1.expect)(Array.isArray(result)).toBe(true);
    // one user is supposed to be added
    (0, vitest_1.expect)(result.length).toBe(1);
    (0, vitest_1.expect)(result[0].firstName.toLowerCase() == newUser.firstName.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(result[0].lastName.toLowerCase() == newUser.lastName.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(result[0].username.toLowerCase() == newUser.username.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(result[0].password == newUser.password).toBe(true);
    (0, vitest_1.expect)(result[0].email.toLowerCase() == newUser.email.toLowerCase()).toBe(true);
}));
(0, vitest_1.test)("Adding a user to the database as a FAILURE", () => __awaiter(void 0, void 0, void 0, function* () {
    // Testing:
    yield (0, vitest_1.expect)(model.addUser({
        firstName: "jo",
        lastName: "name",
        username: "validusername",
        password: "invalid",
        email: "jo@gmail.com",
        role: "user"
    })).rejects.toThrow("Unexpected error.. Error: Error: Invalid Password.. The password must be at least 8 characters long..");
    // Retrieving all users from the database
    const cursor = yield model.getCollection().find();
    const result = yield cursor.toArray();
    (0, vitest_1.expect)(Array.isArray(result)).toBe(true);
    // 0 user added
    (0, vitest_1.expect)(result.length).toBe(0);
}));
// CRUD - R1 read
(0, vitest_1.test)("getSingleUserDetails: find the user with the given valid username : Success", () => __awaiter(void 0, void 0, void 0, function* () {
    // This generates some user data to add it to the db later on
    const newUser = generateUserData();
    // Adding the user to the db through the addUser function in userModelMongoDb
    yield model.addUser({
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        password: newUser.password,
        email: newUser.email,
        role: newUser.role,
    });
    // Get the user details using the method
    const result = yield model.getSingleUserDetails(newUser.username);
    // Ensure the result is not null before running assertions
    if (!result) {
        throw new Error("Expected user not found in database");
    }
    // Testing:
    (0, vitest_1.expect)(result.firstName).toBe(newUser.firstName);
    (0, vitest_1.expect)(result.lastName).toBe(newUser.lastName);
    (0, vitest_1.expect)(result.username).toBe(newUser.username);
    (0, vitest_1.expect)(result.password).toBe(newUser.password);
    (0, vitest_1.expect)(result.email).toBe(newUser.email);
    (0, vitest_1.expect)(result.role).toEqual(newUser.role);
}));
(0, vitest_1.test)("getSingleUserDetails: find the user with the given valid username : Failure", () => __awaiter(void 0, void 0, void 0, function* () {
    // Random invalid username
    const invalidUsername = "DFGH";
    // This generates some user data to add it to the db later on
    const newUser = generateUserData();
    // Adding the user to the db through the addUser function in userModelMongoDb
    yield model.addUser({
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        password: newUser.password,
        email: newUser.email,
        role: newUser.role,
    });
    //Testing:
    yield (0, vitest_1.expect)(model.getSingleUserDetails(invalidUsername)).rejects.toThrow("Find result was null");
}));
// CRUD - R2 read
(0, vitest_1.test)("getAllUserInformation: fetching all user information : Success", () => __awaiter(void 0, void 0, void 0, function* () {
    // Generate 2 users
    const user1 = generateUserData();
    const user2 = generateUserData();
    // Adding them to the collection
    yield model.addUser({
        firstName: user1.firstName,
        lastName: user1.lastName,
        username: user1.username,
        password: user1.password,
        email: user1.email,
        role: user1.role,
    });
    yield model.addUser({
        firstName: user2.firstName,
        lastName: user2.lastName,
        username: user2.username,
        password: user2.password,
        email: user2.email,
        role: user2.role,
    });
    // Fetching all of the users in the database
    const allUsers = yield model.getAllUserInformation();
    // Testing:
    // 2 users expected in the database
    (0, vitest_1.expect)(allUsers.length).toBe(2);
    // Check if both the users are in the database
    (0, vitest_1.expect)(allUsers[0] = user1);
    (0, vitest_1.expect)(allUsers[1] = user2);
}));
(0, vitest_1.test)("getAllUserInformation: fetching all user information : Failure", () => __awaiter(void 0, void 0, void 0, function* () {
    yield model.dropCollection();
    // Fetching all of the users in the database when there are none
    yield (0, vitest_1.expect)(model.getAllUserInformation()).rejects.toThrow("Collection has not been defined..."
    //"There are no users in the collection"
    );
}));
// CRUD - U update
(0, vitest_1.test)("replaceUser: should update the user's information : Success", () => __awaiter(void 0, void 0, void 0, function* () {
    // Generate a user to add to the database
    const newUser = generateUserData();
    yield model.addUser({
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        password: newUser.password,
        email: newUser.email,
        role: newUser.role,
    });
    // New infos to replace the existing user's details
    const newFirstName = "updateName";
    const newLastName = "updateLastName";
    const newUsername = "update123";
    const newPass = "newPAss123&&";
    const newEmail = "update@gmail.com";
    const newRole = "admin";
    // Replace existing user with new user
    const result = yield model.replaceUser(newUser.username, newFirstName, newLastName, newUsername, newPass, newEmail, newRole); // Returns boolean
    // Testing:
    (0, vitest_1.expect)(result).toBe(true);
    // Fetching all of the users in the database
    const allUsers = yield model.getAllUserInformation();
    (0, vitest_1.expect)(allUsers.length).toBe(1);
    (0, vitest_1.expect)(allUsers[0].firstName == newFirstName);
    (0, vitest_1.expect)(allUsers[0].lastName == newLastName);
    (0, vitest_1.expect)(allUsers[0].username == newUsername);
    (0, vitest_1.expect)(allUsers[0].password == newPass);
    (0, vitest_1.expect)(allUsers[0].email == newEmail);
    (0, vitest_1.expect)(allUsers[0].role).toEqual(newUser.role);
}));
(0, vitest_1.test)("replaceUser: should update the user's information : Failure", () => __awaiter(void 0, void 0, void 0, function* () {
    // New infos to replace the existing user's details
    const newFirstName = "updateName";
    const newLastName = "updateLastName";
    const newUsername = "update123";
    const newDateOfBirth = new Date(2000, 2, 2);
    const newPass = "newPAss123&&";
    const newEmail = "update@gmail.com";
    const newRole = "admin";
    //Testing:
    yield (0, vitest_1.expect)(model.replaceUser("randomName", newFirstName, newLastName, newUsername, newPass, newEmail, newRole)).rejects.toThrow("The user with the username: randomName was not found...");
    const infoList = yield model.getAllUserInformation();
    (0, vitest_1.expect)(infoList.length).toBe(0);
}));
// CRUD - D delete
(0, vitest_1.test)("deleteUser: delete a user through username : Success", () => __awaiter(void 0, void 0, void 0, function* () {
    // Generate a random user
    const newUser = generateUserData();
    yield model.addUser({
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        password: newUser.password,
        email: newUser.email,
        role: newUser.role,
    });
    // Delete the user
    const result = yield model.deleteUser(newUser.username);
    // Testing:
    // the result should contain a boolean value indicating whether the deletion was successful 
    (0, vitest_1.expect)(result).toBe(true);
    // Fetching all of the users in the database
    const allUsers = yield model.getAllUserInformation();
    // The user should not be in the database anymore
    (0, vitest_1.expect)(allUsers.length).toBe(0);
}));
(0, vitest_1.test)("deleteUser: delete a user through username : Failure", () => __awaiter(void 0, void 0, void 0, function* () {
    // Try to delete a user with a non existing username
    yield (0, vitest_1.expect)(model.deleteUser("randomName")).rejects.toThrow("The user with the username: randomName was not found, therefore we cannot delete it...");
}));
