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
exports.getUsersByShowId = exports.close = exports.getOccupiedSeats = exports.getTicketsByUser = exports.getTicketsForShow = exports.checkInTicket = exports.addTransaction = exports.initialize = exports.dbName = void 0;
const mongodb_1 = require("mongodb");
const DatabaseError_1 = __importDefault(require("./DatabaseError"));
const dbName = "transactions_db";
exports.dbName = dbName;
let client;
let transactionCollection;
/**
 * Initializes the connection to the transactions database
 */
function initialize(dbName, reset, url) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            client = new mongodb_1.MongoClient(url);
            yield client.connect();
            console.log("Connected to MongoDB Transactions Database");
            const db = client.db(dbName);
            let collectionCursor = yield db.listCollections({ name: "transactions" });
            let collectionArray = yield collectionCursor.toArray();
            if (reset && collectionArray.length > 0) {
                yield db.collection("transactions").drop();
            }
            if (collectionArray.length === 0) {
                yield db.createCollection("transactions");
            }
            transactionCollection = db.collection("transactions");
        }
        catch (error) {
            throw new DatabaseError_1.default("MongoDB connection failed");
        }
    });
}
exports.initialize = initialize;
/**
 * Adds a new ticket purchase transaction
 */
function addTransaction(userId, showId, email, seats) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        const transaction = {
            userId,
            showId,
            seats: seats.map(seat => (Object.assign(Object.assign({}, seat), { checkedIn: false }))),
            email,
            purchaseDate: new Date(),
        };
        try {
            yield transactionCollection.insertOne(transaction);
            return transaction;
        }
        catch (error) {
            throw new DatabaseError_1.default("Error adding transaction");
        }
    });
}
exports.addTransaction = addTransaction;
/**
 * Marks a ticket as checked in
 */
function checkInTicket(ticketId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        const result = yield transactionCollection.updateOne({ "seats.ticketId": ticketId, "seats.checkedIn": false }, // Ensure ticket isn't already used
        { $set: { "seats.$.checkedIn": true } });
        if (result.modifiedCount === 0) {
            throw new DatabaseError_1.default("Ticket is either invalid or already checked in.");
        }
        return true;
    });
}
exports.checkInTicket = checkInTicket;
/**
 * Gets all tickets for a given show
 */
function getTicketsForShow(showId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        return yield transactionCollection.find({ showId }).toArray();
    });
}
exports.getTicketsForShow = getTicketsForShow;
/**
 * Gets all tickets purchased by a user
 */
function getTicketsByUser(userId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        return yield transactionCollection.find({ userId }).toArray();
    });
}
exports.getTicketsByUser = getTicketsByUser;
/**
 * Gets all occupied seats for a given show
 */
function getOccupiedSeats(showId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        const transactions = yield transactionCollection.find({ showId }).toArray();
        return transactions.flatMap(transaction => transaction.seats.map(seat => seat.seatMapId));
    });
}
exports.getOccupiedSeats = getOccupiedSeats;
/**
 * Closes the database connection
 */
function close() {
    return __awaiter(this, void 0, void 0, function* () {
        yield client.close();
        console.log("MongoDB connection closed");
    });
}
exports.close = close;
function getUsersByShowId(id) {
    throw new Error("Function not implemented.");
}
exports.getUsersByShowId = getUsersByShowId;
