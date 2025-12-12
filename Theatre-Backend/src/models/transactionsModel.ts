import { MongoError, Db, MongoClient, Collection } from "mongodb";
import DatabaseError from "./DatabaseError";


interface Transaction {
    ticketId: string;
    userId: string;
    showId: string;
    seatMapId: string;
    email: string;
    checkedIn: boolean;
    checkInTime?: Date;
}

const dbName = "transactions_db";
let client: MongoClient;
let transactionsCollection: Collection<Transaction> | undefined;

async function initialize(dbName: string, reset: boolean, url: string): Promise<void> {
    try {
        client = new MongoClient(url);
        await client.connect();
        console.log("Connected to MongoDB Transactions DB");

        const db: Db = client.db(dbName);
        let collectionCursor = await db.listCollections({ name: "transactions" });
        let collectionArray = await collectionCursor.toArray();

        if (reset && collectionArray.length > 0) await db.collection("transactions").drop();

        if (collectionArray.length === 0) {
            await db.createCollection("transactions");
        }

        transactionsCollection = db.collection("transactions");
    } catch (error) {
        if (error instanceof MongoError) {
            throw new DatabaseError("MongoDB connection failed");
        }
        throw new Error(`Unexpected error: ${error}`);
    }
}

// Function to store new transactions (ticket purchases)
async function addTransaction(ticket: Transaction) {
    if (!transactionsCollection) throw new DatabaseError("Collection not initialized");
    await transactionsCollection.insertOne(ticket);
}

// Function to check if a ticket is already used
async function getTransaction(ticketId: string): Promise<Transaction | null> {
    if (!transactionsCollection) throw new DatabaseError("Collection not initialized");
    return await transactionsCollection.findOne({ ticketId });
}

// Function to check in a ticket
async function checkInTicket(ticketId: string): Promise<boolean> {
    if (!transactionsCollection) throw new DatabaseError("Collection not initialized");

    const transaction = await transactionsCollection.findOne({ ticketId });

    if (!transaction) {
        throw new DatabaseError("Invalid ticket");
    }

    if (transaction.checkedIn) {
        throw new DatabaseError("Ticket already checked in");
    }

    await transactionsCollection.updateOne(
        { ticketId },
        { $set: { checkedIn: true, checkInTime: new Date() } }
    );

    return true;
}
function getCollection(): Collection<Transaction> {
    if (!transactionsCollection) {
      throw new DatabaseError("Collection is not defined. Initialize it first.");
    }
    return transactionsCollection;
  }

export { initialize, addTransaction, getTransaction, checkInTicket, Transaction, getCollection };
