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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.routeRoot = exports.router = void 0;
const express_1 = __importDefault(require("express"));
const model = __importStar(require("../models/userModelMongoDb"));
const DatabaseError_1 = __importDefault(require("../models/DatabaseError"));
const InvalidInputError_1 = __importDefault(require("../models/InvalidInputError"));
const pino_1 = __importDefault(require("pino"));
const logger = (0, pino_1.default)();
const router = express_1.default.Router();
exports.router = router;
const routeRoot = "/users";
exports.routeRoot = routeRoot;
// POST: Add a new user to the database
router.post("/", addUser);
/**
 * Adds a new user to the database with the data sent in the request body.
 * It calls the model function to add the user and returns a success message on success.
 * If there is an error (invalid input or database error), it sends an appropriate response.
 * @param request The HTTP request object containing the user data in the body (firstName, lastName, username, dateOfBirth, password, email).
 * @param response The HTTP response object used to send a success message with user details or an error message.
 */
function addUser(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Call the model to add the new user to the database
            const result = yield model.addUser(request.body.firstName, request.body.lastName, request.body.username, request.body.phoneNumber, request.body.password, request.body.email);
            // Send a success response with the added user's information
            response.status(200);
            response.send(result);
        }
        catch (error) {
            // Handle different types of errors and send appropriate responses
            if (error instanceof InvalidInputError_1.default) {
                logger.error('Invalid Input Error (addUser): Missing or malformed data.', error.message, error.stack);
                response.status(400);
                response.send("Invalid input: " + error.message);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger.error('Database Error (addUser): Failed to add user due to database issue.', error.message, error.stack);
                response.status(500); // Database error might be a server-side issue
                response.send("Database error: " + error.message);
            }
            else {
                logger.error('Unexpected Error (addUser): An unknown error occurred.', error);
                response.status(500); // Fallback for unknown errors
                response.send("An unexpected error occurred");
            }
        }
    });
}
// GET: Retrieve a user's details by email
router.get("/email/:email", getUserByEmail);
/**
 * Retrieves a user's details from the database by their email.
 * Sends a success response with the user's information if found.
 * If there is an error (invalid input or database error), it sends an appropriate response.
 * @param request The HTTP request object, containing the email of the user as a URL parameter (e.g., /users/email/:email).
 * @param response The HTTP response object used to send back the user's details or an error message (e.g., 200 OK, 404 Not Found).
 */
function getUserByEmail(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const allUsers = yield model.getAllUserInformation();
            console.log("All user emails in DB:");
            allUsers.forEach(u => console.log(`- ${u.email}`));
            console.log("Looking for email:", request.params.email);
            const email = decodeURIComponent(request.params.email);
            const user = yield model.getUserByEmail(email);
            if (user === null) {
                response.status(404).send("User not found");
                return;
            }
            // Exclude password from response
            const { password } = user, safeUser = __rest(user, ["password"]);
            response.status(200);
            response.send(safeUser);
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger.info('Invalid Input Error (getUserByEmail): Invalid email format or missing parameter.', error.message, error.stack);
                response.status(400);
                response.send("Invalid input: " + error.message);
            }
            else if (error instanceof DatabaseError_1.default) {
                response.status(500);
                response.send("Database error: " + error.message);
            }
            else {
                logger.info('Unexpected Error (getUserByEmail): An unknown error occurred.', error);
                response.status(500);
                response.send("An unexpected error occurred");
            }
        }
    });
}
// GET: Retrieve a single user's details by username
router.get("/:username", getSingleUserDetails);
/**
 * Retrieves a user's details from the database by their username.
 * Sends a success response with the user's information if found.
 * If there is an error (invalid input or database error), it sends an appropriate response
  * @param request The HTTP request object, containing the username of the user as a URL parameter (e.g., /users/:username).
 * @param response The HTTP response object used to send back the user's details or an error message (e.g., 200 OK, 404 Not Found).
 */
function getSingleUserDetails(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Call the model to fetch the user details by username
            const result = yield model.getUserByUsername(request.params.username);
            if (result === null) {
                response.status(404).send("User not found");
                return;
            }
            if (result === null) {
                response.status(404).send("User not found");
                return;
            }
            // Send a success response with the user's details
            response.status(200);
            response.send(result);
        }
        catch (error) {
            // Handle different types of errors and send appropriate responses
            if (error instanceof InvalidInputError_1.default) {
                logger.info('Invalid Input Error (getSingleUserDetails): Invalid username format or missing parameter.', error.message, error.stack);
                response.status(400);
                response.send("Invalid input: " + error.message);
            }
            else if (error instanceof DatabaseError_1.default) {
                response.status(500); // Database error might be a server-side issue
                response.send("Database error: " + error.message);
            }
            else {
                logger.info('Unexpected Error (getSingleUserDetails): An unknown error occurred.', error);
                response.status(500); // Fallback for unknown errors
                response.send("An unexpected error occurred");
            }
        }
    });
}
// GET: Retrieve all users' details
router.get("/", getAllUsers);
/**
 * Retrieves all users' details from the database.
 * Sends a success response with all the users' information.
 * If there is an error (invalid input or database error), it sends an appropriate response
 * @param request The HTTP request object. This method does not require specific body data or query parameters.
 * @param response The HTTP response object used to send back the list of all users or an error message (e.g., 200 OK, 500 Internal Server Error).
 */
function getAllUsers(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Call the model to fetch all users' details
            const result = yield model.getAllUserInformation();
            response.status(200).json(result);
        }
        catch (error) {
            // Handle different types of errors and send appropriate responses
            if (error instanceof InvalidInputError_1.default) {
                logger.error('Invalid Input Error (getAllUsers): Invalid input provided for retrieving users.', error.message, error.stack);
                response.status(400);
                response.send("Invalid input: " + error.message);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger.error('Database Error (getAllUsers): Failed to retrieve users due to database issue.', error.message, error.stack);
                response.status(500); // Database error might be a server-side issue
                response.send("Database error: " + error.message);
            }
            else {
                logger.error('Unexpected Error (getAllUsers): An unknown error occurred.', error);
                response.status(500); // Fallback for unknown errors
                response.send("An unexpected error occurred");
            }
        }
    });
}
// PUT: Update an existing user's details by username
router.put("/:username", replaceUser);
/**
 * Updates the details of an existing user by their username.
 * It replaces the user's information with the data sent in the request body.
 * If the update is successful, it sends a success response.
 * If there is an error (invalid input or database error), it sends an appropriate response
 * @param request The HTTP request object containing the updated user data in the body (firstName, lastName, username, phoneNumber, password, email).
 * @param response The HTTP response object used to send back the result of the operation (e.g., 200 OK, 400 Bad Request).
 */
function replaceUser(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger.info(request.body);
            if (typeof request.body.firstName === "undefined" ||
                typeof request.body.lastName === "undefined" ||
                typeof request.body.username === "undefined" ||
                typeof request.body.phoneNumber === "undefined" ||
                typeof request.body.password === "undefined" ||
                typeof request.body.email === "undefined") {
                throw new InvalidInputError_1.default("Missing required fields in the request body");
            }
            const originalUsername = request.params.username || request.body.originalUsername;
            // Prepare the updated user object
            const updatedUser = {
                id: request.body.id,
                firstName: request.body.firstName,
                lastName: request.body.lastName,
                username: request.body.username,
                phoneNumber: request.body.phoneNumber,
                password: request.body.password,
                email: request.body.email,
                role: request.body.role || "user",
            };
            // Call the model to update the user in the database
            const result = yield model.replaceUser(originalUsername, // unique username to identify the user to be updated
            updatedUser.firstName, updatedUser.lastName, updatedUser.username, updatedUser.phoneNumber, updatedUser.password, updatedUser.email, updatedUser.role || "user" // Ensure 'role' is included in the updatedUser object, defaulting to "user"
            );
            // If update was successful, send a success response
            if (result) {
                response.status(200);
                response.send(result);
            }
            else {
                // If update failed, send a failure response
                response.status(400);
                response.send(`Failed to update user: ${request.params.username}`);
            }
        }
        catch (error) {
            // Handle different types of errors and send appropriate responses
            if (error instanceof InvalidInputError_1.default) {
                logger.error('Invalid Input Error (replaceUser): Missing or malformed input data.', error.message, error.stack);
                response.status(400);
                response.send("Invalid input: " + error.message);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger.error('Database Error (replaceUser): Failed to update user due to database issue.', error.message, error.stack);
                response.status(500); // Database error might be a server-side issue
                response.send("Database error: " + error.message);
            }
            else {
                logger.error('Unexpected Error (replaceUser): An unknown error occurred.', error);
                response.status(500); // Fallback for unknown errors
                response.send("An unexpected error occurred");
            }
        }
    });
}
// DELETE: Delete a user by username
router.delete("/:username", deleteUser);
/**
 * Deletes a user from the database based on their username.
 * If the deletion is successful, it sends a success response.
 * If there is an error (invalid input or database error), it sends an appropriate response
 * @param request The HTTP request object containing the username to delete in the URL parameter.
 * @param response @param response The HTTP response object used to send back the result or error message.
 */
function deleteUser(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Call the model to delete the user by their username
            const result = yield model.deleteUser(request.params.username);
            // Send a success response after deletion
            response.status(200);
            response.send(result);
        }
        catch (error) {
            // Handle different types of errors and send appropriate responses
            if (error instanceof InvalidInputError_1.default) {
                logger.error('Invalid Input Error (deleteUser): Invalid username or missing parameter.', error.message, error.stack);
                response.status(400);
                response.send("Invalid input: " + error.message);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger.error('Database Error (deleteUser): Failed to delete user due to database issue.', error.message, error.stack);
                response.status(500); // Database error might be a server-side issue
                response.send("Database error: " + error.message);
            }
            else {
                logger.error('Unexpected Error (deleteUser): An unknown error occurred.', error);
                response.status(500); // Fallback for unknown errors
                response.send("An unexpected error occurred");
            }
        }
    });
}
// in controllers/userController.ts
router.get("/:username", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield model.getUserByUsername(req.params.username);
    if (!user)
        return res.status(404).send("User not found");
    res.json(user);
}));
