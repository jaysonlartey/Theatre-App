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
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const model = __importStar(require("./models/userModelMongoDb"));
const port = 1400;
const DatabaseError_1 = __importDefault(require("./models/DatabaseError"));
const InvalidInputError_1 = __importDefault(require("./models/InvalidInputError"));
const logger_1 = __importDefault(require("./logger"));
const pino_http_1 = __importDefault(require("pino-http"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app = (0, express_1.default)();
// HTTP request logging middleware
app.use((0, pino_http_1.default)({
    logger: logger_1.default,
}));
// Example route
app.get("/", (req, res) => {
    logger_1.default.info("Root endpoint accessed");
    res.send("Hello, world!");
});
// Example of different log levels
app.get("/error", (req, res) => {
    logger_1.default.error("This is an error log example");
    res.status(500).json({ message: "Simulated error occurred" });
});
const url = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
// The initialize method in userModelMongoDb
let initialized = model.initialize(model.dbName, false, url);
const userData = [
    { id: 100289, firstName: "Lina", lastName: "Farah", username: "linaf99", phoneNumber: "5141234567", password: "HejjloK26!?", email: "linaf99@gmail.com", role: "admin" },
    { id: 100288, firstName: "Tariq", lastName: "Mansour", username: "tariqm88", phoneNumber: "4387654321", password: "HejjloK26!?", email: "tariqm88@gmail.com", role: "user" },
    { id: 100279, firstName: "Yara", lastName: "Hassan", username: "yarah11", phoneNumber: "4509876543", password: "HejjloK26!?", email: "yarah11@gmail.com", role: "ticket_person" },
    { id: 100278, firstName: "Nour", lastName: "Sabbagh", username: "nour_s", phoneNumber: "6132461357", password: "HejjloK26!?", email: "nour_s@gmail.com", role: "user" },
    { id: 100287, firstName: "Rami", lastName: "Zein", username: "ramizein", phoneNumber: "8197531597", password: "HejjloK26!?", email: "ramizein@gmail.com", role: "admin" },
    { id: 100286, firstName: "Dina", lastName: "Shami", username: "dinash", phoneNumber: "4381122334", password: "HejjloK26!?", email: "dinash@gmail.com", role: "user" },
    { id: 100285, firstName: "Kareem", lastName: "Abboud", username: "kareem23", phoneNumber: "5143344556", password: "HejjloK26!?", email: "kareem23@gmail.com", role: "ticket_person" },
    { id: 100284, firstName: "Salma", lastName: "Tawil", username: "salmatw", phoneNumber: "6471237890", password: "HejjloK26!?", email: "salmatw@gmail.com", role: "user" },
    { id: 100283, firstName: "Jad", lastName: "Khalil", username: "jadkhalil", phoneNumber: "4389988776", password: "HejjloK26!?", email: "jadkhalil@gmail.com", role: "admin" },
    { id: 100282, firstName: "Leen", lastName: "Hamdan", username: "leenhd", phoneNumber: "6135647382", password: "HejjloK26!?", email: "leenhd@gmail.com", role: "user" },
    { id: 100281, firstName: "Zain", lastName: "Nassar", username: "zainn", phoneNumber: "5146781234", password: "HejjloK26!?", email: "zainn@gmail.com", role: "ticket_person" },
];
// To generate the data
const generateUserData = () => userData.splice(Math.floor(Math.random() * userData.length), 1)[0];
http_1.default.createServer(function (request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        yield initialized;
        response.writeHead(200, { "content-type": "text/plain" });
        // Create a new user
        let user1 = generateUserData();
        response.write(yield handleAddUser(user1.firstName, user1.lastName, user1.username, user1.phoneNumber, user1.password, user1.email));
        let user2 = generateUserData();
        response.write(yield handleAddUser(user2.firstName, user2.lastName, user2.username, user2.phoneNumber, user2.password, user2.email));
        // Fail (handled)
        response.write(yield handleAddUser("Alaa", "Kirdi", "alaakd", "6135647382", "he26!?", "alaakd@gmail.com"));
        // Read
        response.write(yield handleReadUser(user1.username));
        response.write(yield handleReadAllUser());
        // Update
        let user3 = generateUserData();
        response.write(yield handleUpdateUser(user1.username, user3));
        // Fail (handled)
        response.write(yield handleUpdateUser("dne", user2));
        // Printing all users
        response.write(yield handleReadAllUser());
        // Delete
        response.write(yield handleDeleteUser(user2.username));
        // Fail (handled)
        response.write(yield handleDeleteUser("dne"));
        // Printing all users
        response.write(yield handleReadAllUser());
        response.end("\nHello World! - Alaa");
    });
}).listen(port, () => {
    console.log(`server running at http://localhost:${port}/`);
});
// HTTP request logging middleware
app.use((0, pino_http_1.default)({
    logger: logger_1.default,
}));
// Example route
app.get("/", (req, res) => {
    logger_1.default.info("Root endpoint accessed");
    res.send("Hello, world!");
});
// Example of different log levels
app.get("/error", (req, res) => {
    logger_1.default.error("This is an error log example");
    res.status(500).json({ message: "Simulated error occurred" });
});
/**
 * Adds a user to the database
 * @param firstName of the user you want to add to the database
 * @param lastName of the user you want to add to the database
 * @param username of the user you want to add to the database
 * @param dateOfBirth of the user you want to add to the database
 * @param password of the user you want to add to the database
 * @param email of the user you want to add to the database
 * @returns A success message if the user is added successfully else an error message
 */
function handleAddUser(firstName, lastName, username, phoneNumber, password, email) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger_1.default.info(`Adding user: ${username}`);
            let result = yield model.addUser(firstName, lastName, username, phoneNumber, password, email, "user" // Default role
            );
            if (result) {
                return `User: ${username} added successfully!\n\n`;
            }
        }
        catch (err) {
            logger_1.default.error({ err }, `Failed to add user: ${username}`);
            if (err instanceof InvalidInputError_1.default)
                return `User: ${username} could not be added to the database because of InvalidInputError...\n\n`;
            else if (err instanceof DatabaseError_1.default)
                return `Error: Database error while adding user: ${username}...\n\n`;
            else
                return `User: ${username} could not be added to the database... \n\n`;
        }
    });
}
/**
 * Retrieves and prints the details of a user by their username
 * @param username of the user you want to fetch information from
 * @returns a string containing the user's details or an error message
 */
function handleReadUser(username) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger_1.default.info(`Reading user: ${username}`);
            // Get user detail
            const user = yield model.getUserByUsername(username);
            if (user) {
                let userDetails = printDetails(user);
                return yield printDetails(user);
            }
            else {
                return `User: ${username} could not be found...\n\n`;
            }
            // Return the string
        }
        catch (err) {
            logger_1.default.error({ err }, `Error reading user: ${username}`);
            if (err instanceof DatabaseError_1.default)
                return `Error: Database error while fetching user: ${username}...\n\n`;
            else
                return `User: ${username} could not be found... ${err}\n\n`;
        }
    });
}
/**
 * Retrieves and print details of all users in the database
 * @returns a string containing the details of all users or an error message if no users are found
 */
function handleReadAllUser() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger_1.default.info("Reading all users");
            const allUsers = yield model.getAllUserInformation();
            let allUsersDetails = "All users:\n------------------------------\n";
            for (const user of allUsers) // Loop over all users
             {
                allUsersDetails += yield printDetails(user);
            }
            allUsersDetails += "------------------------------\n";
            return allUsersDetails;
        }
        catch (err) {
            logger_1.default.error({ err }, "Error reading all users");
            if (err instanceof DatabaseError_1.default)
                return `Error: Database error while fetching all users...\n\n`;
            else
                return `No users found... ${err}\n\n`;
        }
    });
}
/**
 * Handles replacing the user's information in the database with a new user
 * @param originalUsername of the user you want to update
 * @param newUser user you want to replace the old one with
 * @returns a promise to resolve to a string indicating if the update was successful or not
 */
function handleUpdateUser(originalUsername, newUser) {
    var _a;
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger_1.default.info(`Updating user: ${originalUsername}`);
            const validRoles = ["admin", "ticket_person", "user"];
            const inputRole = (_a = newUser.role) !== null && _a !== void 0 ? _a : "";
            const role = validRoles.includes(inputRole) ? inputRole : "user";
            const success = yield model.replaceUser(originalUsername, newUser.firstName, newUser.lastName, newUser.username, newUser.phoneNumber, newUser.password, newUser.email, role);
            if (success) {
                return `User: ${originalUsername} updated successfully!\n\n`;
            }
        }
        catch (err) {
            logger_1.default.error({ err }, `Failed to update user: ${originalUsername}`);
            if (err instanceof InvalidInputError_1.default)
                return `User: ${originalUsername} could not be updated because of InvalidInputError...\n\n`;
            else if (err instanceof DatabaseError_1.default)
                return `Error: Database error while updating user: ${originalUsername}...\n\n`;
            else
                return `User: ${originalUsername} could not be updated... ${err}\n\n`;
        }
        return `Unexpected error during user update...\n\n`;
    });
}
/**
 * Delete a user from the database through their unique username
 * @param username of the user you want to delete
 * @returns a promise that resolves to a string message showing that the user has been successfully deleted else, an error message
 */
function handleDeleteUser(username) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger_1.default.info(`Deleting user: ${username}`);
            const success = yield model.deleteUser(username);
            // If successful, return a success message
            if (success) {
                return `User: ${username} deleted successfully!\n\n`;
            }
        }
        catch (err) {
            logger_1.default.error({ err }, `Error deleting user: ${username}`);
            if (err instanceof DatabaseError_1.default)
                return `Error: Database error while deleting user: ${username}...\n\n`;
            else
                return `User: ${username} could not be deleted... ${err}\n\n`;
        }
        return `Unexpected error during user deletion...\n\n`;
    });
}
/**
 * Prints the details of the user
 * @param user : user object containing information about the user
 * @returns a promise that resolves to a formatted string with the details of the user
 */
function printDetails(user) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            return yield `${user.username} Details:\n -First name: ${user.firstName}\n -Last name: ${user.lastName}\n -Password: ${user.password}\n -Email: ${user.email}\n\n`;
        }
        catch (error) {
            throw new InvalidInputError_1.default(`Error while printing user details: ${error}\n\n`);
        }
    });
}
// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    logger_1.default.info(`🚀 Server running on port ${PORT}`);
});
