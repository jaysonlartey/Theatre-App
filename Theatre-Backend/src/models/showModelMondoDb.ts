const dbName: string = "show_db";

import { MongoError, Db, MongoClient, Collection, Document } from "mongodb";
import { validateShow } from "./validateUtils.js";

import logger from "../logger.js";

import DatabaseError from "./DatabaseError.js"; // CommonJS require
import InvalidInputError from "./InvalidInputError.js"; // CommonJS require

let client: MongoClient; // MongoDB client instance
let showsCollection: Collection<Show> | null; // Collection for storing shows

interface Show {
  showName: string;
  description: string;
  startDate: Date;
  endDate: Date;
  cast: string[];
  directorName: string;
  location: string;
  isHidden: boolean;
  media: string[];
}

/**
 * Connects to the MongoDB database and initializes the 'shows' collection.
 * @param dbName - Name of the database.
 * @param resetFlag - Flag to reset the database (drops the collection if it exists).
 * @param url - url to database
 */
async function initialize(
  dbName: string,
  resetFlag: boolean,
  url: string
): Promise<void> {
  try {
    logger.debug("Debug message");
    logger.trace("Trace message");
    client = new MongoClient(url); // store connected client for use while the app is running
    await client.connect(); // Connect to MongoDB server
    logger.info("Connected to MongoDb");
    const db = client.db(dbName);
    //Check to see if the shows collection exists
    let collectionCursor = db.listCollections({ name: "shows" });
    let collectionArray = await collectionCursor.toArray();
    if (resetFlag && collectionArray.length > 0) {
      await db.collection("shows").drop(); // Drop existing collection if resetFlag is true
    }
    if (collectionArray.length == 0) {
      //collation specifying case-sensitive collection
      const collation = { locale: "en", strength: 1 };
      //No match was found, so create new collection
      await db.createCollection("shows", { collation: collation });
    }
    showsCollection = db.collection("shows"); // convenient access to collection
  } catch (err: unknown) {
    // Handle connection errors
    if (err instanceof MongoError) {
      logger.error("MongoDB connection failed: ", err.message);
    } else if (err instanceof Error) {
      const msg = "Unexpected error occurred: " + err.message;
      logger.info(msg);
      throw new DatabaseError(msg);
    } else {
      const msg = "Unknown issue caught in Initializer. Should not happen";
      logger.error(msg);
      throw new DatabaseError(msg);
    }
  }
}

/**
 * Adds a new show to the database. Can have duplicates as requested by client.
 * @param newShow - The show object to be added.
 * @returns The newly added show.
 */
async function addShow(newShow: Show): Promise<Show> {
  try {
    if (!validateShow(newShow)) {
      const msg: string = `Invalid input for: ${newShow.showName}`;
      logger.info(msg);
      throw new InvalidInputError(msg); // Throws error if validation fails
    }
    if (!showsCollection)
      throw new DatabaseError("Collection has not been defined");

    let result = await showsCollection.insertOne(newShow); // Insert new show into collection

    logger.info("Id of the inserted show: " + result.insertedId);
    return newShow;
  } catch (err: unknown) {
    if (err instanceof InvalidInputError) {
      const msg = "Error occurred in AddShow: " + err.message;
      logger.error(msg);
      throw new InvalidInputError(msg);
    } else if (err instanceof Error) {
      const msg = "Unexpected error occurred in AddShow: " + err.message;
      logger.error(msg);
      throw new DatabaseError(msg);
    } else if (err instanceof MongoError) {
      logger.error(err.message);
      throw new DatabaseError(err.message);
    } else {
      const msg = "Unknown issue caught in AddShow. Should not happen";
      logger.error(msg);
      throw new DatabaseError(msg);
    }
  }
}

/**
 * Gets a show that matches the specified show name.
 * @param name of the show you are trying to get
 * @returns the matching show in the database or an exception indicating occurred error.
 */
async function getSingleShow(name: string): Promise<Show> {
  try {
    if (!showsCollection)
      throw new DatabaseError("Collection has not been defined");
    const match = await showsCollection.findOne<Show>({ showName: name });
    if (!match)
      //handles the null case
      throw new InvalidInputError(
        "Find result was null. Couldn't find a match"
      );
    return match;
  } catch (err: unknown) {
    if (err instanceof DatabaseError) {
      throw err; //rethrow
    } else if (err instanceof Error) {
      logger.error(err.message);
      throw new InvalidInputError(err.message);
    } else {
      throw new DatabaseError(
        "Unexpected error in getSingleShow. Shouldn't happen"
      );
    }
  }
}

/**
 * Gets all the shows from the database
 * @returns an array of all the shows present in the database
 */
async function getAllShows(): Promise<Show[]> {
  try {
    if (!showsCollection)
      throw new DatabaseError("Collection has not been defined");

    const cursor = await showsCollection.find<Show>({});
    const allShows: Show[] = await cursor.toArray();

    return allShows;
  } catch (err: unknown) {
    if (err instanceof DatabaseError) {
      throw err; //rethrow
    } else if (err instanceof Error) {
      logger.error(err.message);
      throw new DatabaseError(err.message);
    } else {
      throw new DatabaseError(
        "An Unknown error has occurred in getAllShows. This should nvr happen"
      );
    }
  }
}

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
async function replaceShow(
  name: string,
  newName: string,
  newDescription: string,
  newStartDate: Date,
  newEndDate: Date,
  newCast: string[],
  newDirectorName: string,
  newLocation: string,
  newIsHidden: boolean,
  newMedia: string[]
): Promise<Show> {
  const match = await getSingleShow(name); // Get the show to replace
  const newShow: Show = {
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
  if (!validateShow(newShow)) {
    const msg: string = `Invalid input for: ${newShow.showName}`;
    logger.error(msg);
    throw new InvalidInputError(msg);
  }

  try {
    if (!showsCollection)
      throw new DatabaseError("Collection has not been defined");

    // $set (Atomic Operator) simply replaces the information of the match
    // with the information of the replacement.
    await showsCollection.updateOne(match, { $set: newShow }); // Replace show

    return newShow;
  } catch (err) {
    if (err instanceof MongoError) {
      logger.error(err.message);
      throw new DatabaseError(err.message);
    } else {
      logger.error("Unexpected error: ", err);
      throw new DatabaseError("Unexpected error");
    }
  }
}

/**
 * Deletes a show from the database.
 * @param showName - Name of the show to be deleted.
 * @returns Boolean indicating success.
 */
async function deleteShow(showName: string) {
  try {
    if (!showsCollection)
      throw new DatabaseError("Collection has not been defined");

    let result = await getSingleShow(showName); // Find the show to delete
    await showsCollection.deleteOne(result); // Delete show

    return true;
  } catch (err) {
    if (err instanceof MongoError) {
      logger.error(err.message);
      throw new DatabaseError("Error, couldn't delete: " + err.message);
    } else if (err instanceof Error) {
      logger.error(err.message);
      throw new InvalidInputError("Error, couldn't delete: " + err.message);
    } else {
      logger.error("Unexpected error: ", err);
      throw new DatabaseError("Unexpected error, couldn't delete");
    }
  }
}

/**
 * Returns the shows collection instance.
 * @returns The shows collection.
 */
function getCollection(): Collection<Show> {
  if (!showsCollection) {
    throw new DatabaseError(
      "Collection is not defined.  Db should have been initialized properly before use."
    );
  }
  return showsCollection;
}

/**
 * Drops the 'shows' collection from the database.
 * Ensures that the collection is removed and the reference to it is reset.
 */
async function dropCollection() {
  const collection = getCollection(); //Retrieve the current shows collection
  await collection.drop(); //Drop the collection from the database
  showsCollection = null; //Reset the collection reference to prevent further access
}

export {
  initialize,
  Show,
  addShow,
  getSingleShow,
  getAllShows,
  dbName,
  replaceShow,
  deleteShow,
  getCollection,
  dropCollection,
};
