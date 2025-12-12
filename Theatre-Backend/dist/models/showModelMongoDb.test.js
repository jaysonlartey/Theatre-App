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
Object.defineProperty(exports, "__esModule", { value: true });
//Import necessary modules and database model
const model = __importStar(require("../models/showModelMondoDb"));
const mongodb_memory_server_1 = require("mongodb-memory-server");
const vitest_1 = require("vitest");
const config_1 = require("vitest/config");
let mongod;
const dbName = "show_db_test"; //Name of the test database
(0, config_1.defineConfig)({
    test: {
        testTimeout: 5000,
    },
});
//Set timeout for Jest tests to 5 seconds
//show data, generated using AI
//Data to be used to generate random show for testing
const showData = [
    //Array containing sample shows for testing various CRUD operations
    {
        showName: "The Phantom of the Opera",
        description: "A tale of love, mystery, and music in a haunted Parisian opera house.",
        startDate: new Date(2025, 2, 15),
        endDate: new Date(2025, 3, 15),
        cast: [
            "John Doe as The Phantom",
            "Jane Smith as Christine",
            "Michael Lee as Raoul",
        ],
        directorName: "Emily Johnson",
        location: "Grand Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/phantom-poster.jpg",
            "https://example.com/phantom-trailer.mp4",
        ],
    },
    {
        showName: "Les Miserables",
        description: "A story of redemption and sacrifice set in 19th-century France.",
        startDate: new Date(2025, 4, 1),
        endDate: new Date(2025, 5, 1),
        cast: [
            "Andrew Black as Jean Valjean",
            "Sarah White as Fantine",
            "Michael Green as Javert",
        ],
        directorName: "Thomas Anderson",
        location: "Queen's Theatre, London",
        isHidden: false,
        media: [
            "https://example.com/les-miserables-poster.jpg",
            "https://example.com/les-miserables-trailer.mp4",
        ],
    },
    {
        showName: "Hamilton",
        description: "The story of Alexander Hamilton told through revolutionary hip-hop.",
        startDate: new Date(2025, 6, 10),
        endDate: new Date(2025, 7, 20),
        cast: [
            "Lin-Manuel Miranda as Hamilton",
            "Leslie Odom Jr. as Aaron Burr",
            "Phillipa Soo as Eliza",
        ],
        directorName: "Thomas Kail",
        location: "Richard Rodgers Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/hamilton-poster.jpg",
            "https://example.com/hamilton-trailer.mp4",
        ],
    },
    {
        showName: "Wicked",
        description: "The untold story of the witches of Oz and their friendship.",
        startDate: new Date(2025, 8, 5),
        endDate: new Date(2025, 9, 10),
        cast: [
            "Idina Menzel as Elphaba",
            "Kristin Chenoweth as Glinda",
            "Joel Grey as The Wizard",
        ],
        directorName: "Joe Mantello",
        location: "Gershwin Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/wicked-poster.jpg",
            "https://example.com/wicked-trailer.mp4",
        ],
    },
    {
        showName: "The Lion King",
        description: "A visually stunning adaptation of Disney's classic animated film.",
        startDate: new Date(2025, 10, 1),
        endDate: new Date(2025, 11, 15),
        cast: [
            "Jelani Remy as Simba",
            "Adrienne Walker as Nala",
            "L. Steven Taylor as Mufasa",
        ],
        directorName: "Julie Taymor",
        location: "Minskoff Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/lion-king-poster.jpg",
            "https://example.com/lion-king-trailer.mp4",
        ],
    },
    {
        showName: "Chicago",
        description: "A satirical look at fame, justice, and media sensationalism.",
        startDate: new Date(2025, 11, 5),
        endDate: new Date(2026, 0, 5),
        cast: [
            "Bianca Marroquín as Roxie Hart",
            "Amra-Faye Wright as Velma Kelly",
            "Ryan Silverman as Billy Flynn",
        ],
        directorName: "Walter Bobbie",
        location: "Ambassador Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/chicago-poster.jpg",
            "https://example.com/chicago-trailer.mp4",
        ],
    },
    {
        showName: "Mamma Mia",
        description: "A musical based on the songs of ABBA, set on a Greek island.",
        startDate: new Date(2026, 1, 10),
        endDate: new Date(2026, 2, 10),
        cast: [
            "Judy McLane as Donna Sheridan",
            "Felicia Finley as Tanya",
            "Lauren Cohn as Rosie",
        ],
        directorName: "Phyllida Lloyd",
        location: "Novello Theatre, London",
        isHidden: false,
        media: [
            "https://example.com/mamma-mia-poster.jpg",
            "https://example.com/mamma-mia-trailer.mp4",
        ],
    },
    {
        showName: "Dear Evan Hansen",
        description: "A deeply personal and profoundly contemporary musical about life and the way we live it.",
        startDate: new Date(2026, 3, 15),
        endDate: new Date(2026, 4, 20),
        cast: [
            "Ben Platt as Evan Hansen",
            "Laura Dreyfuss as Zoe Murphy",
            "Rachel Bay Jones as Heidi Hansen",
        ],
        directorName: "Michael Greif",
        location: "Music Box Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/dear-evan-hansen-poster.jpg",
            "https://example.com/dear-evan-hansen-trailer.mp4",
        ],
    },
    {
        showName: "The Book of Mormon",
        description: "A satirical musical about two Mormon missionaries sent to Uganda.",
        startDate: new Date(2026, 5, 5),
        endDate: new Date(2026, 6, 10),
        cast: [
            "Andrew Rannells as Elder Price",
            "Josh Gad as Elder Cunningham",
            "Nikki M. James as Nabulungi",
        ],
        directorName: "Casey Nicholaw",
        location: "Eugene O'Neill Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/book-of-mormon-poster.jpg",
            "https://example.com/book-of-mormon-trailer.mp4",
        ],
    },
    {
        showName: "Frozen",
        description: "A heartwarming stage adaptation of Disney's beloved animated film.",
        startDate: new Date(2026, 7, 1),
        endDate: new Date(2026, 8, 5),
        cast: [
            "Caissie Levy as Elsa",
            "Patti Murin as Anna",
            "Jelani Alladin as Kristoff",
        ],
        directorName: "Michael Grandage",
        location: "St. James Theatre, New York City",
        isHidden: false,
        media: [
            "https://example.com/frozen-poster.jpg",
            "https://example.com/frozen-trailer.mp4",
        ],
    },
];
/**
 * Generates random show data from the predefined list.
 * Removes the selected show from the array to prevent duplicates.
 */
const generateShowData = () => showData.splice(Math.floor(Math.random() * showData.length), 1)[0];
(0, vitest_1.beforeAll)(() => __awaiter(void 0, void 0, void 0, function* () {
    // This will create a new instance of "MongoMemoryServer" and automatically start it
    mongod = yield mongodb_memory_server_1.MongoMemoryServer.create();
    console.log("Mock Database started");
}));
//Make sure the database is empty before each test. This runs before each test.
(0, vitest_1.beforeEach)(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const url = mongod.getUri();
        yield model.initialize(dbName, true, url);
    }
    catch (err) {
        if (err instanceof Error) {
            console.log(err.message);
        }
        else {
            console.log("An unknown error occurred.");
        }
    }
}));
/**
 * Test adding a valid show to the database.
 * Should pass and validate inserted data.
 */
(0, vitest_1.test)("Adding a show to the database: Success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShow = generateShowData(); //Generate a random show
    yield model.addShow(newShow); //Add show to database
    const cursor = yield model.getCollection().find(); //Retrieve all shows
    const results = yield cursor.toArray(); //Convert cursor to array
    (0, vitest_1.expect)(Array.isArray(results)).toBe(true); //Verify results are an array
    (0, vitest_1.expect)(results.length).toBe(1); //Should have one show in the database
    //added show should correspond to the one we tried adding
    (0, vitest_1.expect)(results[0].showName.toLowerCase() == newShow.showName.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(results[0].description.toLowerCase() === newShow.description.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(new Date(results[0].startDate).getTime() === newShow.startDate.getTime()).toBe(true);
    (0, vitest_1.expect)(new Date(results[0].endDate).getTime() === newShow.endDate.getTime()).toBe(true);
    (0, vitest_1.expect)(results[0].cast.length === newShow.cast.length).toBe(true);
    for (let i = 0; i < newShow.cast.length; i++) {
        (0, vitest_1.expect)(results[0].cast[i].toLowerCase() === newShow.cast[i].toLowerCase()).toBe(true);
    }
}));
/**
 * Test adding an invalid show (empty name).
 * Should fail and throw a validation error.
 */
(0, vitest_1.test)("Adding a show to the database: FAIL", () => __awaiter(void 0, void 0, void 0, function* () {
    const invalidShow = {
        showName: "",
        description: "An epic tale of broken dreams.",
        startDate: new Date("2025-05-01"),
        endDate: new Date("2025-06-01"),
        cast: ["Andrew Black as Jean Valjean", "Sarah White as Fantine"],
        directorName: "Thomas Anderson",
        location: "Queen's Theatre, London",
        isHidden: false,
        media: [
            "https://example.com/media/les-miserables-poster.jpg",
            "https://example.com/media/les-miserables-trailer.mp4",
        ],
    };
    //Expect validation error for empty name
    yield (0, vitest_1.expect)(model.addShow(invalidShow)).rejects.toThrow("Unexpected error: Show name must be a non-empty string.");
}));
//R1
/**
 * Retrieve a single show by name.
 * Should return the correct show object.
 */
(0, vitest_1.test)("getSingleShow. Find the show with the given valid show name: Success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShow = generateShowData();
    yield model.addShow(newShow); //Add the show
    const result = yield model.getSingleShow(newShow.showName); //Retrieve by name
    (0, vitest_1.expect)(result.showName.toLowerCase() == newShow.showName.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(result.description.toLowerCase() === newShow.description.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(new Date(result.startDate).getTime() === newShow.startDate.getTime()).toBe(true);
    (0, vitest_1.expect)(new Date(result.endDate).getTime() === newShow.endDate.getTime()).toBe(true);
    (0, vitest_1.expect)(result.cast.length === newShow.cast.length).toBe(true);
    for (let i = 0; i < newShow.cast.length; i++) {
        (0, vitest_1.expect)(result.cast[i].toLowerCase() === newShow.cast[i].toLowerCase()).toBe(true);
    }
}));
/**
 * Attempt to retrieve a show with an invalid name.
 * Should throw a not found error.
 */
(0, vitest_1.test)("getSingleShow. Find the show with the given valid show name: FAIL", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShow = generateShowData();
    yield model.addShow(newShow);
    const invalidShowName = ""; //Invalid empty name
    yield (0, vitest_1.expect)(model.getSingleShow(invalidShowName)).rejects.toThrow("Find result was null. Couldn't find a match");
}));
//R2
/**
 * Retrieve all shows from the database.
 * Should return an array of all inserted shows.
 */
(0, vitest_1.test)("getAllShows. Retrieve all the shows in database: Success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShow1 = generateShowData();
    yield model.addShow(newShow1);
    const newShow2 = generateShowData();
    yield model.addShow(newShow2);
    const allShows = yield model.getAllShows(); //Fetch all shows
    (0, vitest_1.expect)(allShows.length).toBe(2); //Should retrieve 2 shows
    //should be the ones added
    (0, vitest_1.expect)((allShows[0] = newShow1));
    (0, vitest_1.expect)((allShows[1] = newShow2));
}));
(0, vitest_1.test)("getAllShows: fetching all user information: Failure", () => __awaiter(void 0, void 0, void 0, function* () {
    yield model.dropCollection();
    yield (0, vitest_1.expect)(model.getAllShows()).rejects.toThrow("Collection has not been defined");
}));
//U
/**
 * Replace an existing show with new data.
 * Should successfully update the show.
 */
(0, vitest_1.test)("ReplaceShow: should update the show's information: Success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShow = generateShowData();
    yield model.addShow(newShow); //Add initial show
    //Define updated show data
    const newShowInfo = {
        showName: "NewShow",
        description: "A visually stunning stage adaptation of Disney's classic animated film",
        startDate: new Date("2025-07-05"),
        endDate: new Date("2025-10-15"),
        cast: ["Brandon A. McCall", "Pearl Khwezi"],
        directorName: "Julie Taymor",
        location: "Minskoff Theatre, New York",
        isHidden: false,
        media: ["lion_king_poster.jpg", "lion_king_trailer.mp4"],
    };
    //Replace the show with updated info
    const result = yield model.ReplaceShow(newShow.showName, newShowInfo.showName, newShowInfo.description, newShowInfo.startDate, newShowInfo.endDate, newShowInfo.cast, newShowInfo.directorName, newShowInfo.location, newShowInfo.isHidden, newShowInfo.media);
    const allShows = yield model.getAllShows(); //Verify update
    (0, vitest_1.expect)(allShows.length).toBe(1); //remains 1
    //information should match too
    (0, vitest_1.expect)(allShows[0].showName.toLowerCase() == newShowInfo.showName.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(allShows[0].description.toLowerCase() ===
        newShowInfo.description.toLowerCase()).toBe(true);
    (0, vitest_1.expect)(new Date(allShows[0].startDate).getTime() ===
        newShowInfo.startDate.getTime()).toBe(true);
    (0, vitest_1.expect)(new Date(allShows[0].endDate).getTime() === newShowInfo.endDate.getTime()).toBe(true);
    (0, vitest_1.expect)(allShows[0].cast.length === newShowInfo.cast.length).toBe(true);
    for (let i = 0; i < newShowInfo.cast.length; i++) {
        (0, vitest_1.expect)(allShows[0].cast[i].toLowerCase() === newShowInfo.cast[i].toLowerCase()).toBe(true);
    }
}));
/**
 * Attempt to replace a non-existent show in the database.
 * Should fail and throw an error indicating the show was not found.
 */
(0, vitest_1.test)("ReplaceShow: should update the show's information: FAIL", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShowName = "Something that doesn't exist"; //Non-existent show name
    //New show information that should not be applied as the show doesn't exist
    const newShowInfo = {
        showName: "NewShow",
        description: "A visually stunning stage adaptation of Disney's classic animated film",
        startDate: new Date("2025-07-05"),
        endDate: new Date("2025-10-15"),
        cast: ["Brandon A. McCall", "Pearl Khwezi"],
        directorName: "Julie Taymor",
        location: "Minskoff Theatre, New York",
        isHidden: false,
        media: ["lion_king_poster.jpg", "lion_king_trailer.mp4"],
    };
    //Attempt to replace a non-existent show, expecting an error
    yield (0, vitest_1.expect)(model.ReplaceShow(newShowName, newShowInfo.showName, newShowInfo.description, newShowInfo.startDate, newShowInfo.endDate, newShowInfo.cast, newShowInfo.directorName, newShowInfo.location, newShowInfo.isHidden, newShowInfo.media)).rejects.toThrow("Find result was null");
    //Verify that no new shows have been added after the failed replacement
    const allShows = yield model.getAllShows();
    (0, vitest_1.expect)(allShows.length).toBe(0); //The database should still be empty
}));
//D
/**
 * Delete a show from the database.
 * Should successfully remove the show.
 */
(0, vitest_1.test)("deleteShow. Delete show by its name: Success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShow = generateShowData();
    yield model.addShow(newShow); //Add a show
    const result = yield model.deleteShow(newShow.showName); //Delete show
    (0, vitest_1.expect)(result).toBe(true); //Should return success flag
    const allShows = yield model.getAllShows(); //Verify deletion
    (0, vitest_1.expect)(allShows.length).toBe(0);
}));
/**
 * Attempt to delete a show with a non-existent name from the database.
 * Should fail and throw an error since the show doesn't exist.
 */
(0, vitest_1.test)("deleteShow. delete a show by its name: FAIL", () => __awaiter(void 0, void 0, void 0, function* () {
    const newShow = generateShowData(); //Generate and add a valid show for setup
    yield model.addShow(newShow);
    //Attempt to delete a non-existent show, expecting an error
    yield (0, vitest_1.expect)(model.deleteShow("Show that doesn't exist")).rejects.toThrow("Unexpected error, couldn't delete");
    //Verify that the original show is still present after the failed deletion
    const allShows = yield model.getAllShows();
    (0, vitest_1.expect)(allShows.length).toBe(1); //Only one show should exist
}));
(0, vitest_1.afterAll)(() => __awaiter(void 0, void 0, void 0, function* () {
    yield mongod.stop(); // Stop the MongoMemoryServer
    console.log("Mock Database stopped");
}));
