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
exports.getCollection = exports.checkInTicket = exports.getTransaction = exports.addTransaction = exports.initialize = void 0;
const mongodb_1 = require("mongodb");
const DatabaseError_1 = __importDefault(require("./DatabaseError"));
const dbName = "transactions_db";
let client;
let transactionsCollection;
function initialize(dbName, reset, url) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            client = new mongodb_1.MongoClient(url);
            yield client.connect();
            console.log("Connected to MongoDB Transactions DB");
            const db = client.db(dbName);
            let collectionCursor = yield db.listCollections({ name: "transactions" });
            let collectionArray = yield collectionCursor.toArray();
            if (reset && collectionArray.length > 0)
                yield db.collection("transactions").drop();
            if (collectionArray.length === 0) {
                yield db.createCollection("transactions");
            }
            transactionsCollection = db.collection("transactions");
        }
        catch (error) {
            if (error instanceof mongodb_1.MongoError) {
                throw new DatabaseError_1.default("MongoDB connection failed");
            }
            throw new Error(`Unexpected error: ${error}`);
        }
    });
}
exports.initialize = initialize;
// Function to store new transactions (ticket purchases)
function addTransaction(ticket) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionsCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        yield transactionsCollection.insertOne(ticket);
    });
}
exports.addTransaction = addTransaction;
// Function to check if a ticket is already used
function getTransaction(ticketId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionsCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        return yield transactionsCollection.findOne({ ticketId });
    });
}
exports.getTransaction = getTransaction;
// Function to check in a ticket
function checkInTicket(ticketId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!transactionsCollection)
            throw new DatabaseError_1.default("Collection not initialized");
        const transaction = yield transactionsCollection.findOne({ ticketId });
        if (!transaction) {
            throw new DatabaseError_1.default("Invalid ticket");
        }
        if (transaction.checkedIn) {
            throw new DatabaseError_1.default("Ticket already checked in");
        }
        yield transactionsCollection.updateOne({ ticketId }, { $set: { checkedIn: true, checkInTime: new Date() } });
        return true;
    });
}
exports.checkInTicket = checkInTicket;
function getCollection() {
    if (!transactionsCollection) {
        throw new DatabaseError_1.default("Collection is not defined. Initialize it first.");
    }
    return transactionsCollection;
}
exports.getCollection = getCollection;
