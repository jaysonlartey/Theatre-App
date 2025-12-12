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
exports.getCollection = exports.close = exports.deleteSeat = exports.updateSeat = exports.getAllSeats = exports.getSeat = exports.addSeat = exports.initialize = exports.dbName = void 0;
const mongodb_1 = require("mongodb");
const ValidateUtils = __importStar(require("./validateUtils"));
const InvalidInputError_1 = __importDefault(require("./InvalidInputError"));
const DatabaseError_1 = __importDefault(require("./DatabaseError"));
const logger_js_1 = __importDefault(require("../logger.js"));
const dbName = "seatMap_db";
exports.dbName = dbName;
let client;
let seatMapCollection;
/**
 * Initializes the connection to the mongo database
 * @param dbName Name of Database
 * @param reset If true, drop collection and reinitialize, if false, just connect to the db
 * @param url URL used to connect to remote service (MongoDb)
 */
function initialize(dbName, reset, url) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            client = new mongodb_1.MongoClient(url);
            yield client.connect();
            logger_js_1.default.info("Connected to MongoDb");
            const db = client.db(dbName);
            let collectionCursor = yield db.listCollections({ name: "seatMap" });
            let collectionArray = yield collectionCursor.toArray();
            if (reset && collectionArray.length > 0)
                yield db.collection("seatMap").drop();
            logger_js_1.default.info("Existing collection dropped");
            if (collectionArray.length == 0) {
                const collation = { locale: "en", strength: 1 };
                yield db.createCollection("seatMap", { collation: collation });
                logger_js_1.default.info("Created new seatMap collection");
            }
            seatMapCollection = db.collection("seatMap");
        }
        catch (error) {
            if (error instanceof mongodb_1.MongoError) {
                logger_js_1.default.error("MongoDB connection failed");
                throw new DatabaseError_1.default("MongoDB connection failed");
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error: ${error.message}`);
                throw new DatabaseError_1.default(`Database error: ${error.message}`);
            }
            else {
                logger_js_1.default.error(`Unexpected error: ${error}`);
                throw new Error(`Unexpected error: ${error}`);
            }
        }
    });
}
exports.initialize = initialize;
/** closes connection to mongo database */
function close() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield client.close();
            logger_js_1.default.info("MongoDb connection closed");
        }
        catch (error) {
            logger_js_1.default.error("Error closing MongoDb connection", error);
        }
    });
}
exports.close = close;
/**
 * Function used only for unit testing purposes
 */
function getCollection() {
    if (!seatMapCollection)
        throw new DatabaseError_1.default("Collection is not defined. Db should have been initialized properly before use");
    return seatMapCollection;
}
exports.getCollection = getCollection;
/**
 * function that adds seat to seatMap
 * @param seatNum seat number
 * @param amount price of the seat
 * @param available if seat is bought or not
 * @returns
 */
function addSeat(seatNum, amount, available, seatMapId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!ValidateUtils.isValid(seatNum, amount, available, seatMapId)) {
            const message = `Invalid input: seat number: ${seatNum}, price: ${amount} or availability: ${available}`;
            logger_js_1.default.warn(message);
            throw new InvalidInputError_1.default(message);
        }
        if (!seatMapCollection) {
            throw new DatabaseError_1.default("Collection not initialized");
        }
        try {
            const existingSeat = yield seatMapCollection.findOne({
                seatNum: seatNum,
                seatMapId: seatMapId,
            });
            if (existingSeat) {
                logger_js_1.default.error(`Seat ${seatNum} already exists!`);
                throw new DatabaseError_1.default(`Seat ${seatNum} already exists!`);
            }
            let seat = {
                seatMapId: seatMapId,
                seatNum: seatNum,
                price: amount,
                availability: available,
            };
            yield (seatMapCollection === null || seatMapCollection === void 0 ? void 0 : seatMapCollection.insertOne(seat));
            logger_js_1.default.info(`Seat ${seatNum} added to the collection`);
            return seat;
        }
        catch (error) {
            if (error instanceof mongodb_1.MongoError) {
                logger_js_1.default.error("Error concerning the database");
                throw new DatabaseError_1.default("Error concerning the database");
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error: ${error.message}`);
                throw new DatabaseError_1.default(`Database error: ${error.message}`);
            }
            else {
                logger_js_1.default.error("General error while adding seat");
                throw new Error("General error!");
            }
        }
    });
}
exports.addSeat = addSeat;
/**
 * Function that gets seat from seat map database
 * @param seatNum seat number
 * @returns Seat if it's found, throws if not found
 */
function getSeat(seatNum, seatMapId) {
    return __awaiter(this, void 0, void 0, function* () {
        ValidateUtils.isValid(seatNum, 1, true, seatMapId);
        if (!seatMapCollection) {
            logger_js_1.default.error("Collection not initialized");
            throw new DatabaseError_1.default("Collection not initialized");
        }
        try {
            let foundSeat = yield (seatMapCollection === null || seatMapCollection === void 0 ? void 0 : seatMapCollection.findOne({
                seatNum: seatNum,
                seatMapId: seatMapId,
            }));
            if (!foundSeat) {
                logger_js_1.default.error(`Seat ${seatNum} not found`);
                throw new DatabaseError_1.default("Seat was not found");
            }
            return foundSeat;
        }
        catch (error) {
            if (error instanceof mongodb_1.MongoError) {
                logger_js_1.default.error("MongoDB connection failed while fetching seat");
                throw new DatabaseError_1.default("MongoDB connection failed");
            }
            else if (error instanceof Error) {
                logger_js_1.default.error(`Error fetching seat: ${error.message}`);
                throw new DatabaseError_1.default(error.message);
            }
            else {
                logger_js_1.default.error("General error while fetching seat");
                throw new DatabaseError_1.default("General error!");
            }
        }
    });
}
exports.getSeat = getSeat;
/**
 * Function that gets all the seats from the database
 * @returns array of seats
 */
function getAllSeats() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!seatMapCollection) {
            logger_js_1.default.error("Collection not initialized");
            throw new DatabaseError_1.default("Collection not initialized");
        }
        try {
            const cursor = yield seatMapCollection.find({});
            const seats = yield cursor.toArray();
            if (seats.length == 0) {
                logger_js_1.default.warn("No seats found in collection");
                throw new DatabaseError_1.default("Collection is empty! There are no seats");
            }
            return seats;
        }
        catch (error) {
            if (error instanceof mongodb_1.MongoError) {
                logger_js_1.default.error("MongoDB connection failed while fetching all seats");
                throw new DatabaseError_1.default("MongoDB connection failed");
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error: ${error.message}`);
                throw new DatabaseError_1.default(`Database error: ${error.message}`);
            }
            else {
                logger_js_1.default.error("Unexpected error while fetching seats");
                throw new Error("Unexpected error");
            }
        }
    });
}
exports.getAllSeats = getAllSeats;
/**
 * Function that updates seat's availability
 * @param seatNum Seat Number
 * @param availability If seat is available or not (bought or not)
 * @returns count of updated items(1 if updated, 0 if not)
 */
function updateSeat(seatNum, availability, price, seatMapId) {
    return __awaiter(this, void 0, void 0, function* () {
        ValidateUtils.isValid(seatNum, price, availability, seatMapId);
        try {
            let seat = yield getSeat(seatNum, seatMapId);
            if (!seat) {
                logger_js_1.default.error(`Seat ${seatNum} not found for update`);
                throw new DatabaseError_1.default("Seat was not found");
            }
            if (seat.availability === availability && seat.price === price) {
                logger_js_1.default.info(`No changes for seat ${seatNum}, skipping update`);
                return false;
            }
            if (seat.availability === availability) {
                logger_js_1.default.warn(`Seat ${seatNum} availability unchanged, updating price `);
            }
            let filter = { seatNum: seat.seatNum, seatMapId: seat.seatMapId };
            const update = {
                $set: {
                    availability: availability,
                    price: price,
                },
            };
            const result = yield (seatMapCollection === null || seatMapCollection === void 0 ? void 0 : seatMapCollection.updateOne(filter, update));
            if (!result) {
                logger_js_1.default.error(`Failed to update seat ${seatNum}`);
                throw new DatabaseError_1.default("Seat could not be updated");
            }
            logger_js_1.default.info(`Seat ${seatNum} updated successfully`);
            return true;
        }
        catch (error) {
            if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error: ${error.message}`);
                throw new DatabaseError_1.default(`Database error: ${error.message}`);
            }
            else if (error instanceof mongodb_1.MongoError) {
                logger_js_1.default.error("MongoDB connection failed while updating seat");
                throw new DatabaseError_1.default("MongoDB connection failed");
            }
            else if (error instanceof Error) {
                logger_js_1.default.error(`Error updating seat: ${error.message}`);
                throw new Error(error.message);
            }
            else {
                logger_js_1.default.error("Unexpected error while updating seat");
                throw new Error("Unexpected error");
            }
        }
    });
}
exports.updateSeat = updateSeat;
/**
 * Function that deletes seat from seat map database
 * @param seatNum seat number
 * @returns Count of deleted items(1 if deleted, 0 if not)
 */
function deleteSeat(seatNum, seatMapId) {
    return __awaiter(this, void 0, void 0, function* () {
        ValidateUtils.isValid(seatNum, 1, true, seatMapId);
        try {
            let seat = yield getSeat(seatNum, seatMapId);
            if (!seat) {
                logger_js_1.default.error(`Seat ${seatNum} not found for deletion`);
                throw new DatabaseError_1.default("Seat was not found");
            }
            let seatQuery = { seatNum: seat.seatNum, seatMapId: seat.seatMapId };
            const result = yield (seatMapCollection === null || seatMapCollection === void 0 ? void 0 : seatMapCollection.deleteOne(seatQuery));
            if (!result) {
                logger_js_1.default.error(`Failed to delete seat ${seatNum}`);
                throw new DatabaseError_1.default("Seat could not be deleted");
            }
            logger_js_1.default.info(`Seat ${seatNum} deleted successfully`);
            return result.deletedCount;
        }
        catch (error) {
            if (error instanceof DatabaseError_1.default) {
                logger_js_1.default.error(`Database error: ${error.message}`);
                throw new DatabaseError_1.default(`Database error: ${error.message}`);
            }
            else if (error instanceof mongodb_1.MongoError) {
                logger_js_1.default.error("MongoDB connection failed while deleting seat");
                throw new DatabaseError_1.default("MongoDB connection failed");
            }
            else {
                logger_js_1.default.error("Unexpected error while deleting seat");
                throw new Error("Unexpected error");
            }
        }
    });
}
exports.deleteSeat = deleteSeat;
