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
exports.routeRoot = exports.router = void 0;
const express_1 = __importDefault(require("express"));
const model = __importStar(require("../models/showModelMondoDb"));
const DatabaseError_1 = __importDefault(require("../models//DatabaseError"));
const InvalidInputError_1 = __importDefault(require("../models/InvalidInputError"));
const logger_js_1 = __importDefault(require("../logger.js"));
const router = express_1.default.Router();
exports.router = router;
const routeRoot = "/shows";
exports.routeRoot = routeRoot;
/**
 * Handles adding a new show to the database.
 * Validates input and returns an appropriate response.
 */
router.post("/", addShow);
/**
 * Handles adding a new show to the database.
 *
 * @param {Request} request - The HTTP request object containing show details in the request body.
 * @param {Response} response - The HTTP response object used to send the operation result.
 * @returns {Promise<void>} A promise that resolves when the show has been added or an error
 * (400 if there was invalid input, 500 if database error) response is sent.
 *
 * @throws {InvalidInputError} If the request body contains invalid input data.
 * @throws {DatabaseError} If there is an issue saving the show in the database.
 * @throws {Error} For any other unexpected errors.
 */
function addShow(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Extract show data from the request body
            const showToAdd = {
                showName: request.body.showName,
                description: request.body.description,
                startDate: new Date(request.body.startDate),
                endDate: new Date(request.body.endDate),
                cast: request.body.cast,
                directorName: request.body.directorName,
                location: request.body.location,
                isHidden: request.body.isHidden,
                media: request.body.media,
            };
            // Add show to the database
            const result = yield model.addShow(showToAdd);
            logger_js_1.default.info(`Show added successfully:`, result);
            response.status(200);
            response.send(result); // Send the added show object as a response
        }
        catch (error) {
            // Handle validation and database errors
            if (error instanceof InvalidInputError_1.default) {
                logger_js_1.default.error(`Invalid input error: ${error.message}`, {
                    requestBody: request.body,
                });
                response.status(400);
                response.send({
                    errorMessage: "Invalid input while trying to add a show: " + error.message,
                });
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error while adding show: ${error.message}`, {
                    requestBody: request.body,
                });
                response.status(500); // Database error might be a server-side issue
                response.send({
                    errorMessage: "Database error while trying to add a show: " + error.message,
                });
            }
            else {
                logger_js_1.default.error(`Unexpected error: ${error instanceof Error ? error.message : error}`);
                response.status(500); // Fallback for unknown errors
                response.send({
                    errorMessage: "Something went wrong while trying to add a show: " +
                        (error instanceof Error ? error.message : "Unknown error"),
                });
            }
        }
    });
}
/**
 * Retrieves all shows from the database.
 */
router.get("/all", getAllShows);
/**
 * Retrieves all shows from the database and returns them in the response.
 *
 * @param {Request} request - The HTTP request object.
 * @param {Response} response - The HTTP response object used to send the retrieved show data.
 * @returns {Promise<void>} A promise that resolves when the response is sent. (400 if there was invalid input, 500 if database error)
 *
 * @throws {InvalidInputError} If there is an issue with the request.
 * @throws {DatabaseError} If there is an issue retrieving shows from the database.
 * @throws {Error} For any other unexpected errors.
 */
function getAllShows(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield model.getAllShows();
            logger_js_1.default.info(`Successfully retrieved ${result.length} shows.`);
            // Send the response
            response.status(200).send(result); // Send the array of shows as a JSON response
            //response.end();
        }
        catch (error) {
            // Handle possible errors
            if (error instanceof InvalidInputError_1.default) {
                logger_js_1.default.error(`Invalid input error in getAllShows: ${error.message}`, {
                    requestParams: request.params,
                });
                response.status(400);
                response.send({
                    errorMessage: "Invalid input while trying to get all shows: " + error.message,
                });
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error in getAllShows: ${error.message}`);
                response.status(500); // Database error might be a server-side issue
                response.send({
                    errorMessage: "Database error while trying to get all shows: " + error.message,
                });
            }
            else {
                logger_js_1.default.error(`Unexpected error in getAllShows: ${error instanceof Error ? error.message : error}`);
                response.status(500); // Fallback for unknown errors
                response.send({
                    errorMessage: "Something went wrong while trying to get all shows: " +
                        (error instanceof Error ? error.message : "Unknown error"),
                });
            }
        }
    });
}
/**
 * Retrieves a specific show by name.
 */
router.get("/:showName", getSingleShow);
/**
 * Retrieves a specific show by its name.
 *
 * @param request - The request object containing the show name as a URL parameter.
 * @param response - The response object used to send back the requested show details.
 * @returns A success response with show details or an error response if not found. (400 if there was invalid input, 500 if database error)
 */
function getSingleShow(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Extract the show name from the request URL parameter and fetch the show details from the database
            const result = yield model.getSingleShow(request.params.showName);
            logger_js_1.default.info(`Show found:`, result);
            response.status(200);
            response.send(result);
        }
        catch (error) {
            // Handle invalid input errors
            if (error instanceof InvalidInputError_1.default) {
                logger_js_1.default.error(`Invalid input error in getSingleShow: ${error.message}`, {
                    requestParams: request.params,
                });
                response.status(400);
                response.send({
                    errorMessage: "Invalid input while trying to get a show: " + error.message,
                });
            }
            else if (error instanceof DatabaseError_1.default) {
                // Handle database errors
                logger_js_1.default.error(`Database error in getSingleShow: ${error.message}`, {
                    requestParams: request.params,
                });
                response.status(500); // Database error might be a server-side issue
                response.send({
                    errorMessage: "Database error while trying to get a show: " + error.message,
                });
            }
            else {
                // Catch any unexpected errors
                logger_js_1.default.error(`Unexpected error in getSingleShow: ${error instanceof Error ? error.message : error}`);
                response.status(500); // Fallback for unknown errors
                response.send({
                    errorMessage: "Something went wrong while trying to get a show: " +
                        (error instanceof Error ? error.message : "Unknown error"),
                });
            }
        }
    });
}
router.put("/update", replaceShow);
/**
 * Updates an existing show with new details. User should specify all the fields in the body.
 *
 * @param request - The request object containing the original show name and new show details in a body.
 * @param response - The response object used to send back the updated show details.
 * @returns A success response with updated show details or an error response if not found.
 * (400 if there was invalid input, 500 if database error)
 */
function replaceShow(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Extract the name of the show to be replaced
            const showToReplace = request.body.showName;
            // Create a new show object with updated details
            const showToReplaceItWith = {
                showName: request.body.newShowName,
                description: request.body.newDescription,
                startDate: new Date(request.body.newStartDate),
                endDate: new Date(request.body.newEndDate),
                cast: request.body.newCast,
                directorName: request.body.newDirectorName,
                location: request.body.newLocation,
                isHidden: request.body.newIsHidden,
                media: request.body.newMedia,
            };
            // Perform the replacement operation in the database
            const result = yield model.replaceShow(showToReplace, showToReplaceItWith.showName, showToReplaceItWith.description, showToReplaceItWith.startDate, showToReplaceItWith.endDate, showToReplaceItWith.cast, showToReplaceItWith.directorName, showToReplaceItWith.location, showToReplaceItWith.isHidden, showToReplaceItWith.media);
            // Send a success response with the updated show details
            logger_js_1.default.info(`Show replaced successfully:`, result);
            response.status(200);
            response.send(result);
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger_js_1.default.error(`Invalid input error in replaceShow: ${error.message}`, {
                    requestBody: request.body,
                });
                response.status(400);
                response.send({
                    errorMessage: "Invalid input while trying to update a show: " + error.message,
                });
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error in replaceShow: ${error.message}`, {
                    requestBody: request.body,
                });
                response.status(500); // Database error might be a server-side issue
                response.send({
                    errorMessage: "Database error while trying to update a show: " + error.message,
                });
            }
            else {
                logger_js_1.default.error(`Unexpected error in replaceShow: ${error instanceof Error ? error.message : error}`);
                response.status(500); // Fallback for unknown errors
                response.send({
                    errorMessage: "Something went wrong while trying to update a show: " +
                        (error instanceof Error ? error.message : "Unknown error"),
                });
            }
        }
    });
}
router.delete("/:showName", deleteShow);
/**
 * Deletes a show by its name.
 *
 * @param request - The request object containing the show name as a URL parameter.
 * @param response - The response object used to confirm the deletion.
 * @returns A success response if deletion was successful or an error response if not found.
 * (400 if there was invalid input, 500 if database error)
 */
function deleteShow(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Extract the show name from the request URL parameter and attempt to delete the show from the database
            const result = yield model.deleteShow(request.params.showName);
            if (result) {
                logger_js_1.default.info(`Successfully deleted the show: ${request.params.showName}`);
                response.status(200);
                response.send(`Successfully deleted the show ${request.params.showName}.`);
            }
            else {
                throw new InvalidInputError_1.default(`Couldn't delete the user ${request.params.showName}.`);
            }
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger_js_1.default.error(`Invalid input error in deleteShow: ${error.message}`, {
                    requestParams: request.params,
                });
                response.status(400);
                response.send({
                    errorMessage: "Invalid input while trying to delete a show: " + error.message,
                });
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error in deleteShow: ${error.message}`, {
                    requestParams: request.params,
                });
                response.status(500); // Database error might be a server-side issue
                response.send({
                    errorMessage: "Database error while trying to delete a show: " + error.message,
                });
            }
            else {
                logger_js_1.default.error(`Unexpected error in deleteShow: ${error instanceof Error ? error.message : error}`);
                response.status(500); // Fallback for unknown errors
                response.send({
                    errorMessage: "Something went wrong while trying to delete a show: " +
                        (error instanceof Error ? error.message : "Unknown error"),
                });
            }
        }
    });
}
/**
 * Formats a show object into a readable string.
 * @param show - The show object.
 * @returns A string representation of the show.
 */
function showToString(show) {
    return `
  Show Name: ${show.showName}
  Description: ${show.description}
  Start Date: ${show.startDate.toDateString()}
  End Date: ${show.endDate.toDateString()}
  Cast: ${show.cast.join(", ")}
  Director: ${show.directorName}
  Location: ${show.location}
  Hidden: ${show.isHidden ? "yes" : "no"}
  Media: ${show.media.join(", ")}
  `;
}
