import { MongoError, Db, MongoClient, Collection, Document } from "mongodb";
import * as ValidateUtils from "./validateUtils";
import InvalidInputError from "./InvalidInputError";
import DatabaseError from "./DatabaseError";
import validator from "validator";
import logger from "../logger.js";

interface SeatMap {
  // to use when more seatMaps get added
  seatMapId?: number;
  seatNum: number;
  price: number;
  availability: boolean;
  isUsed?: boolean;
}
const dbName = "seatMap_db";
let client: MongoClient;
let seatMapCollection: Collection<SeatMap> | undefined;
/**
 * Initializes the connection to the mongo database
 * @param dbName Name of Database
 * @param reset If true, drop collection and reinitialize, if false, just connect to the db
 * @param url URL used to connect to remote service (MongoDb)
 */
async function initialize(
  dbName: string,
  reset: boolean,
  url: string
): Promise<void> {
  try {
    client = new MongoClient(url);
    await client.connect();
    logger.info("Connected to MongoDb");
    const db: Db = client.db(dbName);
    let collectionCursor = await db.listCollections({ name: "seatMap" });
    let collectionArray = await collectionCursor.toArray();
    if (reset && collectionArray.length > 0)
      await db.collection("seatMap").drop();
    logger.info("Existing collection dropped");

    if (collectionArray.length == 0) {
      const collation = { locale: "en", strength: 1 };
      await db.createCollection("seatMap", { collation: collation });
      logger.info("Created new seatMap collection");
    }
    seatMapCollection = db.collection("seatMap");
  } catch (error) {
    if (error instanceof MongoError) {
      logger.error("MongoDB connection failed");
      throw new DatabaseError("MongoDB connection failed");
    } else if (error instanceof DatabaseError) {
      logger.error(`Database error: ${error.message}`);
      throw new DatabaseError(`Database error: ${error.message}`);
    } else {
      logger.error(`Unexpected error: ${error}`);
      throw new Error(`Unexpected error: ${error}`);
    }
  }
}
/** closes connection to mongo database */
async function close() {
  try {
    await client.close();
    logger.info("MongoDb connection closed");
  } catch (error) {
    logger.error("Error closing MongoDb connection", error);
  }
}
/**
 * Function used only for unit testing purposes
 */
function getCollection(): Collection<SeatMap> {
  if (!seatMapCollection)
    throw new DatabaseError(
      "Collection is not defined. Db should have been initialized properly before use"
    );
  return seatMapCollection;
}
/**
 * function that adds seat to seatMap
 * @param seatNum seat number
 * @param amount price of the seat
 * @param available if seat is bought or not
 * @returns
 */
async function addSeat(
  seatNum: number,
  amount: number,
  available: boolean,
  seatMapId: number
) {
  if (!ValidateUtils.isValid(seatNum, amount, available, seatMapId)) {
    const message: string = `Invalid input: seat number: ${seatNum}, price: ${amount} or availability: ${available}`;
    logger.warn(message);
    throw new InvalidInputError(message);
  }
  if (!seatMapCollection) {
    throw new DatabaseError("Collection not initialized");
  }
  try {
    const existingSeat = await seatMapCollection.findOne({
      seatNum: seatNum,
      seatMapId: seatMapId,
    });
    if (existingSeat) {
      logger.error(`Seat ${seatNum} already exists!`);
      throw new DatabaseError(`Seat ${seatNum} already exists!`);
    }
    let seat: SeatMap = {
      seatMapId: seatMapId,
      seatNum: seatNum,
      price: amount,
      availability: available,
    };
    await seatMapCollection?.insertOne(seat);
    logger.info(`Seat ${seatNum} added to the collection`);
    return seat;
  } catch (error) {
    if (error instanceof MongoError) {
      logger.error("Error concerning the database");
      throw new DatabaseError("Error concerning the database");
    } else if (error instanceof DatabaseError) {
      logger.error(`Database error: ${error.message}`);
      throw new DatabaseError(`Database error: ${error.message}`);
    } else {
      logger.error("General error while adding seat");
      throw new Error("General error!");
    }
  }
}
/**
 * Function that gets seat from seat map database
 * @param seatNum seat number
 * @returns Seat if it's found, throws if not found
 */
async function getSeat(seatNum: number, seatMapId: number) {
  ValidateUtils.isValid(seatNum, 1, true, seatMapId);
  if (!seatMapCollection) {
    logger.error("Collection not initialized");
    throw new DatabaseError("Collection not initialized");
  }
  try {
    let foundSeat = await seatMapCollection?.findOne({
      seatNum: seatNum,
      seatMapId: seatMapId,
    });
    if (!foundSeat) {
      logger.error(`Seat ${seatNum} not found`);
      throw new DatabaseError("Seat was not found");
    }

    return foundSeat;
  } catch (error) {
    if (error instanceof MongoError) {
      logger.error("MongoDB connection failed while fetching seat");
      throw new DatabaseError("MongoDB connection failed");
    } else if (error instanceof Error) {
      logger.error(`Error fetching seat: ${error.message}`);
      throw new DatabaseError(error.message);
    } else {
      logger.error("General error while fetching seat");
      throw new DatabaseError("General error!");
    }
  }
}
/**
 * Function that gets all the seats from the database
 * @returns array of seats
 */
async function getAllSeats(): Promise<SeatMap[]> {
  if (!seatMapCollection) {
    logger.error("Collection not initialized");
    throw new DatabaseError("Collection not initialized");
  }
  try {
    const cursor = await seatMapCollection.find<SeatMap>({});
    const seats: SeatMap[] = await cursor.toArray();
    if (seats.length == 0) {
      logger.warn("No seats found in collection");
      throw new DatabaseError("Collection is empty! There are no seats");
    }
    return seats;
  } catch (error: unknown) {
    if (error instanceof MongoError) {
      logger.error("MongoDB connection failed while fetching all seats");
      throw new DatabaseError("MongoDB connection failed");
    } else if (error instanceof DatabaseError) {
      logger.error(`Database error: ${error.message}`);
      throw new DatabaseError(`Database error: ${error.message}`);
    } else {
      logger.error("Unexpected error while fetching seats");
      throw new Error("Unexpected error");
    }
  }
}
/**
 * Function that updates seat's availability
 * @param seatNum Seat Number
 * @param availability If seat is available or not (bought or not)
 * @returns count of updated items(1 if updated, 0 if not)
 */
async function updateSeat(
  seatNum: number,
  availability: boolean,
  price: number,
  seatMapId: number
) {
  ValidateUtils.isValid(seatNum, price, availability, seatMapId);

  try {
    let seat = await getSeat(seatNum, seatMapId);
    if (!seat) {
      logger.error(`Seat ${seatNum} not found for update`);
      throw new DatabaseError("Seat was not found");
    }
    if (seat.availability === availability && seat.price === price) {
      logger.info(`No changes for seat ${seatNum}, skipping update`);
      return false;
    }
    if (seat.availability === availability) {
      logger.warn(`Seat ${seatNum} availability unchanged, updating price `);
    }

    let filter = { seatNum: seat.seatNum, seatMapId: seat.seatMapId };
    const update = {
      $set: {
        availability: availability,
        price: price,
      },
    };

    const result = await seatMapCollection?.updateOne(filter, update);
    if (!result) {
      logger.error(`Failed to update seat ${seatNum}`);
      throw new DatabaseError("Seat could not be updated");
    }

    logger.info(`Seat ${seatNum} updated successfully`);
    return true;
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      logger.error(`Database error: ${error.message}`);
      throw new DatabaseError(`Database error: ${error.message}`);
    } else if (error instanceof MongoError) {
      logger.error("MongoDB connection failed while updating seat");
      throw new DatabaseError("MongoDB connection failed");
    } else if (error instanceof Error) {
      logger.error(`Error updating seat: ${error.message}`);
      throw new Error(error.message);
    } else {
      logger.error("Unexpected error while updating seat");
      throw new Error("Unexpected error");
    }
  }
}
/**
 * Function that deletes seat from seat map database
 * @param seatNum seat number
 * @returns Count of deleted items(1 if deleted, 0 if not)
 */
async function deleteSeat(seatNum: number, seatMapId: number) {
  ValidateUtils.isValid(seatNum, 1, true, seatMapId);

  try {
    let seat = await getSeat(seatNum, seatMapId);
    if (!seat) {
      logger.error(`Seat ${seatNum} not found for deletion`);
      throw new DatabaseError("Seat was not found");
    }

    let seatQuery = { seatNum: seat.seatNum, seatMapId: seat.seatMapId };
    const result = await seatMapCollection?.deleteOne(seatQuery);
    if (!result) {
      logger.error(`Failed to delete seat ${seatNum}`);
      throw new DatabaseError("Seat could not be deleted");
    }

    logger.info(`Seat ${seatNum} deleted successfully`);
    return result.deletedCount;
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      logger.error(`Database error: ${error.message}`);
      throw new DatabaseError(`Database error: ${error.message}`);
    } else if (error instanceof MongoError) {
      logger.error("MongoDB connection failed while deleting seat");
      throw new DatabaseError("MongoDB connection failed");
    } else {
      logger.error("Unexpected error while deleting seat");
      throw new Error("Unexpected error");
    }
  }
}

export {
  dbName,
  initialize,
  addSeat,
  getSeat,
  getAllSeats,
  updateSeat,
  deleteSeat,
  close,
  getCollection,
  SeatMap,
};
