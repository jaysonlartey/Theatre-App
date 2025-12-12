import { MongoClient, Db, Collection, WithId, Document } from "mongodb";
import DatabaseError from "./DatabaseError";


interface Transaction {
    userId: string;
    showId: string;
    seats: { seatMapId: string; ticketId: string; checkedIn: boolean }[]; // Each seat has a ticket ID and check-in status
    email: string;
    purchaseDate: Date;
}

const dbName = "transactions_db";
let client: MongoClient;
let transactionCollection: Collection<Transaction> | undefined;

/**
 * Initializes the connection to the transactions database
 */
async function initialize(dbName: string, reset: boolean, url: string): Promise<void> {
    try {
        client = new MongoClient(url);
        await client.connect();
        console.log("Connected to MongoDB Transactions Database");

        const db: Db = client.db(dbName);
        let collectionCursor = await db.listCollections({ name: "transactions" });
        let collectionArray = await collectionCursor.toArray();

        if (reset && collectionArray.length > 0) {
            await db.collection("transactions").drop();
        }

        if (collectionArray.length === 0) {
            await db.createCollection("transactions");
        }

        transactionCollection = db.collection("transactions");
    } catch (error) {
        throw new DatabaseError("MongoDB connection failed");
    }
}

/**
 * Adds a new ticket purchase transaction
 */
async function addTransaction(userId: string, showId: string, email: string, seats: { seatMapId: string; ticketId: string }[]) {
    if (!transactionCollection) throw new DatabaseError("Collection not initialized");

    const transaction: Transaction = {
        userId,
        showId,
        seats: seats.map(seat => ({ ...seat, checkedIn: false })), // Initially, no seats are checked in
        email,
        purchaseDate: new Date(),
    };

    try {
        await transactionCollection.insertOne(transaction);
        return transaction;
    } catch (error) {
        throw new DatabaseError("Error adding transaction");
    }
}

/**
 * Marks a ticket as checked in
 */
async function checkInTicket(ticketId: string) {
    if (!transactionCollection) throw new DatabaseError("Collection not initialized");

    const result = await transactionCollection.updateOne(
        { "seats.ticketId": ticketId, "seats.checkedIn": false }, // Ensure ticket isn't already used
        { $set: { "seats.$.checkedIn": true } }
    );

    if (result.modifiedCount === 0) {
        throw new DatabaseError("Ticket is either invalid or already checked in.");
    }

    return true;
}

/**
 * Gets all tickets for a given show
 */
async function getTicketsForShow(showId: string) {
    if (!transactionCollection) throw new DatabaseError("Collection not initialized");
    return await transactionCollection.find({ showId }).toArray();
}

/**
 * Gets all tickets purchased by a user
 */
async function getTicketsByUser(userId: string) {
    if (!transactionCollection) throw new DatabaseError("Collection not initialized");
    return await transactionCollection.find({ userId }).toArray();
}

/**
 * Gets all occupied seats for a given show
 */
async function getOccupiedSeats(showId: string) {
    if (!transactionCollection) throw new DatabaseError("Collection not initialized");

    const transactions = await transactionCollection.find({ showId }).toArray();
    return transactions.flatMap(transaction => transaction.seats.map(seat => seat.seatMapId));
}

/**
 * Closes the database connection
 */
async function close() {
    await client.close();
    console.log("MongoDB connection closed");
}

  

export {
    dbName,
    initialize,
    addTransaction,
    checkInTicket,
    getTicketsForShow,
    getTicketsByUser,
    getOccupiedSeats,
    close,
    Transaction
};
    export function getUsersByShowId(id: any) {
        throw new Error("Function not implemented.");
    }

