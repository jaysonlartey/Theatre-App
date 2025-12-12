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
exports.dropCollection = exports.getCollection = exports.deleteShow = exports.replaceShow = exports.dbName = exports.getAllShows = exports.getSingleShow = exports.addShow = exports.initialize = void 0;
const dbName = "show_db";
exports.dbName = dbName;
const mongodb_1 = require("mongodb");
const validateUtils_js_1 = require("./validateUtils.js");
const logger_js_1 = __importDefault(require("../logger.js"));
const DatabaseError_js_1 = __importDefault(require("./DatabaseError.js")); // CommonJS require
const InvalidInputError_js_1 = __importDefault(require("./InvalidInputError.js")); // CommonJS require
let client; // MongoDB client instance
let showsCollection; // Collection for storing shows
/**
 * Connects to the MongoDB database and initializes the 'shows' collection.
 * @param dbName - Name of the database.
 * @param resetFlag - Flag to reset the database (drops the collection if it exists).
 * @param url - url to database
 */
function initialize(dbName, resetFlag, url) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger_js_1.default.debug("Debug message");
            logger_js_1.default.trace("Trace message");
            client = new mongodb_1.MongoClient(url); // store connected client for use while the app is running
            yield client.connect(); // Connect to MongoDB server
            logger_js_1.default.info("Connected to MongoDb");
            const db = client.db(dbName);
            //Check to see if the shows collection exists
            let collectionCursor = db.listCollections({ name: "shows" });
            let collectionArray = yield collectionCursor.toArray();
            if (resetFlag && collectionArray.length > 0) {
                yield db.collection("shows").drop(); // Drop existing collection if resetFlag is true
            }
            if (collectionArray.length == 0) {
                //collation specifying case-sensitive collection
                const collation = { locale: "en", strength: 1 };
                //No match was found, so create new collection
                yield db.createCollection("shows", { collation: collation });
            }
            showsCollection = db.collection("shows"); // convenient access to collection
        }
        catch (err) {
            // Handle connection errors
            if (err instanceof mongodb_1.MongoError) {
                logger_js_1.default.error("MongoDB connection failed: ", err.message);
            }
            else if (err instanceof Error) {
                const msg = "Unexpected error occurred: " + err.message;
                logger_js_1.default.info(msg);
                throw new DatabaseError_js_1.default(msg);
            }
            else {
                const msg = "Unknown issue caught in Initializer. Should not happen";
                logger_js_1.default.error(msg);
                throw new DatabaseError_js_1.default(msg);
            }
        }
    });
}
exports.initialize = initialize;
/**
 * Adds a new show to the database. Can have duplicates as requested by client.
 * @param newShow - The show object to be added.
 * @returns The newly added show.
 */
function addShow(newShow) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            if (!(0, validateUtils_js_1.validateShow)(newShow)) {
                const msg = `Invalid input for: ${newShow.showName}`;
                logger_js_1.default.info(msg);
                throw new InvalidInputError_js_1.default(msg); // Throws error if validation fails
            }
            if (!showsCollection)
                throw new DatabaseError_js_1.default("Collection has not been defined");
            let result = yield showsCollection.insertOne(newShow); // Insert new show into collection
            logger_js_1.default.info("Id of the inserted show: " + result.insertedId);
            return newShow;
        }
        catch (err) {
            if (err instanceof InvalidInputError_js_1.default) {
                const msg = "Error occurred in AddShow: " + err.message;
                logger_js_1.default.error(msg);
                throw new InvalidInputError_js_1.default(msg);
            }
            else if (err instanceof Error) {
                const msg = "Unexpected error occurred in AddShow: " + err.message;
                logger_js_1.default.error(msg);
                throw new DatabaseError_js_1.default(msg);
            }
            else if (err instanceof mongodb_1.MongoError) {
                logger_js_1.default.error(err.message);
                throw new DatabaseError_js_1.default(err.message);
            }
            else {
                const msg = "Unknown issue caught in AddShow. Should not happen";
                logger_js_1.default.error(msg);
                throw new DatabaseError_js_1.default(msg);
            }
        }
    });
}
exports.addShow = addShow;
/**
 * Gets a show that matches the specified show name.
 * @param name of the show you are trying to get
 * @returns the matching show in the database or an exception indicating occurred error.
 */
function getSingleShow(name) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            if (!showsCollection)
                throw new DatabaseError_js_1.default("Collection has not been defined");
            const match = yield showsCollection.findOne({ showName: name });
            if (!match)
                //handles the null case
                throw new InvalidInputError_js_1.default("Find result was null. Couldn't find a match");
            return match;
        }
        catch (err) {
            if (err instanceof DatabaseError_js_1.default) {
                throw err; //rethrow
            }
            else if (err instanceof Error) {
                logger_js_1.default.error(err.message);
                throw new InvalidInputError_js_1.default(err.message);
            }
            else {
                throw new DatabaseError_js_1.default("Unexpected error in getSingleShow. Shouldn't happen");
            }
        }
    });
}
exports.getSingleShow = getSingleShow;
/**
 * Gets all the shows from the database
 * @returns an array of all the shows present in the database
 */
function getAllShows() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            if (!showsCollection)
                throw new DatabaseError_js_1.default("Collection has not been defined");
            const cursor = yield showsCollection.find({});
            const allShows = yield cursor.toArray();
            return allShows;
        }
        catch (err) {
            if (err instanceof DatabaseError_js_1.default) {
                throw err; //rethrow
            }
            else if (err instanceof Error) {
                logger_js_1.default.error(err.message);
                throw new DatabaseError_js_1.default(err.message);
            }
            else {
                throw new DatabaseError_js_1.default("An Unknown error has occurred in getAllShows. This should nvr happen");
            }
        }
    });
}
exports.getAllShows = getAllShows;
/**
 * Replaces an existing show with new data.
 * @param name - The current name of the show to be replaced.
 * @param newName - New name of the show.
 * @param newDescription - New description.
 * @param newStartDate - New start date.
 * @param newEndDate - New end date.
 * @param newCast - Updated cast list.
 * @param newDirectorName - Updated director name.
 * @param newLocation - New location.
 * @param newIsHidden - Visibility status.
 * @param newMedia - Updated media list.
 * @returns Updated show object.
 */
function replaceShow(name, newName, newDescription, newStartDate, newEndDate, newCast, newDirectorName, newLocation, newIsHidden, newMedia) {
    return __awaiter(this, void 0, void 0, function* () {
        const match = yield getSingleShow(name); // Get the show to replace
        const newShow = {
            showName: newName,
            description: newDescription,
            startDate: newStartDate,
            endDate: newEndDate,
            cast: newCast,
            directorName: newDirectorName,
            location: newLocation,
            isHidden: newIsHidden,
            media: newMedia,
        };
        if (!(0, validateUtils_js_1.validateShow)(newShow)) {
            const msg = `Invalid input for: ${newShow.showName}`;
            logger_js_1.default.error(msg);
            throw new InvalidInputError_js_1.default(msg);
        }
        try {
            if (!showsCollection)
                throw new DatabaseError_js_1.default("Collection has not been defined");
            // $set (Atomic Operator) simply replaces the information of the match
            // with the information of the replacement.
            yield showsCollection.updateOne(match, { $set: newShow }); // Replace show
            return newShow;
        }
        catch (err) {
            if (err instanceof mongodb_1.MongoError) {
                logger_js_1.default.error(err.message);
                throw new DatabaseError_js_1.default(err.message);
            }
            else {
                logger_js_1.default.error("Unexpected error: ", err);
                throw new DatabaseError_js_1.default("Unexpected error");
            }
        }
    });
}
exports.replaceShow = replaceShow;
/**
 * Deletes a show from the database.
 * @param showName - Name of the show to be deleted.
 * @returns Boolean indicating success.
 */
function deleteShow(showName) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            if (!showsCollection)
                throw new DatabaseError_js_1.default("Collection has not been defined");
            let result = yield getSingleShow(showName); // Find the show to delete
            yield showsCollection.deleteOne(result); // Delete show
            return true;
        }
        catch (err) {
            if (err instanceof mongodb_1.MongoError) {
                logger_js_1.default.error(err.message);
                throw new DatabaseError_js_1.default("Error, couldn't delete: " + err.message);
            }
            else if (err instanceof Error) {
                logger_js_1.default.error(err.message);
                throw new InvalidInputError_js_1.default("Error, couldn't delete: " + err.message);
            }
            else {
                logger_js_1.default.error("Unexpected error: ", err);
                throw new DatabaseError_js_1.default("Unexpected error, couldn't delete");
            }
        }
    });
}
exports.deleteShow = deleteShow;
/**
 * Returns the shows collection instance.
 * @returns The shows collection.
 */
function getCollection() {
    if (!showsCollection) {
        throw new DatabaseError_js_1.default("Collection is not defined.  Db should have been initialized properly before use.");
    }
    return showsCollection;
}
exports.getCollection = getCollection;
/**
 * Drops the 'shows' collection from the database.
 * Ensures that the collection is removed and the reference to it is reset.
 */
function dropCollection() {
    return __awaiter(this, void 0, void 0, function* () {
        const collection = getCollection(); //Retrieve the current shows collection
        yield collection.drop(); //Drop the collection from the database
        showsCollection = null; //Reset the collection reference to prevent further access
    });
}
exports.dropCollection = dropCollection;
