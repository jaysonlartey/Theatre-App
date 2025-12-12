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
const model = __importStar(require("./seatMapModelMongoDb"));
const mongodb_memory_server_1 = require("mongodb-memory-server");
const vitest_1 = require("vitest");
const config_1 = require("vitest/config");
let mongod;
(0, vitest_1.beforeAll)(() => __awaiter(void 0, void 0, void 0, function* () {
    mongod = yield mongodb_memory_server_1.MongoMemoryServer.create();
    console.log("Mock Database Started");
}));
(0, vitest_1.afterAll)(() => __awaiter(void 0, void 0, void 0, function* () {
    yield mongod.stop();
    console.log("Mock Database Stopped");
}));
const seatData = [
    { seatNum: 10, price: 1.99, availability: true },
    { seatNum: 20, price: 2.99, availability: true },
    { seatNum: 30, price: 3.99, availability: true },
    { seatNum: 40, price: 4.99, availability: true },
    { seatNum: 50, price: 5.99, availability: true },
    { seatNum: 60, price: 6.99, availability: true },
];
const generateSeatData = () => {
    const index = Math.floor((Math.random() * seatData.length));
    return seatData.slice(index, index + 1)[0];
};
const dbName = "seatMap_db_test";
(0, config_1.defineConfig)({
    test: {
        testTimeout: 5000,
    },
});
(0, vitest_1.beforeEach)(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const url = mongod.getUri();
        console.log(url);
        yield model.initialize(dbName, true, url);
    }
    catch (error) {
        if (error instanceof Error) {
            console.log(error.message);
        }
        else {
            console.log("unknown error occurred");
        }
    }
}));
(0, vitest_1.afterEach)(() => __awaiter(void 0, void 0, void 0, function* () {
    yield model.close();
}));
(0, vitest_1.test)("Add seat to DB success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat = yield generateSeatData();
    yield model.addSeat(newSeat.seatNum, newSeat.price, newSeat.availability);
    const cursor = yield model.getCollection().find();
    const results = yield cursor.toArray();
    (0, vitest_1.expect)(Array.isArray(results)).toBe(true);
    (0, vitest_1.expect)(results.length).toBe(1);
    (0, vitest_1.expect)(results[0].seatNum == newSeat.seatNum).toBe(true);
    (0, vitest_1.expect)(results[0].price == newSeat.price).toBe(true);
    (0, vitest_1.expect)(results[0].availability == newSeat.availability).toBe(true);
}));
(0, vitest_1.test)("Add seat to DB invalid input", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat = generateSeatData();
    newSeat.price = -1.99;
    yield (0, vitest_1.expect)(model.addSeat(newSeat.seatNum, newSeat.price, newSeat.availability)).rejects.toThrow();
}));
(0, vitest_1.test)("Get seat from DB success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat2 = generateSeatData();
    yield model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability);
    const seat = yield model.getSeat(newSeat2.seatNum);
    (0, vitest_1.expect)(seat.seatNum == newSeat2.seatNum).toBe(true);
    (0, vitest_1.expect)(seat.price == newSeat2.price).toBe(true);
    (0, vitest_1.expect)(seat.availability == newSeat2.availability).toBe(true);
}));
(0, vitest_1.test)("Get seat from DB fail", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat2 = generateSeatData();
    yield model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability);
    yield (0, vitest_1.expect)(model.getSeat(newSeat2.seatNum * 10)).rejects.toThrow();
}));
(0, vitest_1.test)("Get all seats from DB success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat = generateSeatData();
    const newSeat2 = generateSeatData();
    yield model.addSeat(newSeat.seatNum, newSeat.price, newSeat.availability);
    yield model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability);
    const seats = yield model.getAllSeats();
    (0, vitest_1.expect)(Array.isArray(seats)).toBe(true);
    (0, vitest_1.expect)(seats.length).toBe(2);
}));
(0, vitest_1.test)("Update seat from DB success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat2 = generateSeatData();
    yield model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability);
    const nbOfResults = yield model.updateSeat(newSeat2.seatNum, { availability: false });
    (0, vitest_1.expect)(nbOfResults).toBe(1);
}));
(0, vitest_1.test)("Update seat from DB fail", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat2 = generateSeatData();
    yield model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability);
    yield (0, vitest_1.expect)(model.updateSeat(newSeat2.seatNum * 100, { availability: false })).rejects.toThrow();
}));
(0, vitest_1.test)("Delete seat from DB success", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat2 = generateSeatData();
    yield model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability);
    const nbOfResults = yield model.deleteSeat(newSeat2.seatNum);
    (0, vitest_1.expect)(nbOfResults).toBe(1);
}));
(0, vitest_1.test)("Delete seat from DB fail", () => __awaiter(void 0, void 0, void 0, function* () {
    const newSeat2 = generateSeatData();
    yield model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability);
    yield (0, vitest_1.expect)(model.deleteSeat(newSeat2.seatNum * 10)).rejects.toThrow();
}));
