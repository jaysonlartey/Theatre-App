import * as model from "./seatMapModelMongoDb";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from "vitest";
import { defineConfig } from "vitest/config";

let mongod: MongoMemoryServer;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  console.log("Mock Database Started");
});
afterAll(async () => {
  await mongod.stop();
  console.log("Mock Database Stopped");
});

const seatData = [
  { seatNum: 10, price: 1.99, availability: true },
  { seatNum: 20, price: 2.99, availability: true },
  { seatNum: 30, price: 3.99, availability: true },
  { seatNum: 40, price: 4.99, availability: true },
  { seatNum: 50, price: 5.99, availability: true },
  { seatNum: 60, price: 6.99, availability: true },
];

const seatMapId = 1; // Fixed seatMapId for all tests

const generateSeatData = (): model.SeatMap => {
  const index = Math.floor(Math.random() * seatData.length);
  return seatData[index];
};

const dbName = "seatMap_db_test";

defineConfig({
  test: {
    testTimeout: 5000,
  },
});

beforeEach(async () => {
  try {
    const url: string = mongod.getUri();
    console.log(url);
    await model.initialize(dbName, true, url);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.log(error.message);
    } else {
      console.log("unknown error occurred");
    }
  }
});

afterEach(async () => {
  await model.close();
});

test("Add seat to DB success", async () => {
  const newSeat: model.SeatMap = generateSeatData();
  await model.addSeat(newSeat.seatNum, newSeat.price, newSeat.availability, seatMapId);

  const cursor = await model.getCollection().find({ seatMapId });
  const results = await cursor.toArray();

  expect(Array.isArray(results)).toBe(true);
  expect(results.length).toBe(1);

  expect(results[0].seatNum).toBe(newSeat.seatNum);
  expect(results[0].price).toBe(newSeat.price);
  expect(results[0].availability).toBe(newSeat.availability);
  expect(results[0].seatMapId).toBe(seatMapId);
});

test("Add seat to DB invalid input", async () => {
  const newSeat: model.SeatMap = generateSeatData();
  newSeat.price = -1.99;
  await expect(
    model.addSeat(newSeat.seatNum, newSeat.price, newSeat.availability, seatMapId)
  ).rejects.toThrow();
});

test("Get seat from DB success", async () => {
  const newSeat2: model.SeatMap = generateSeatData();
  await model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability, seatMapId);
  const seat = await model.getSeat(newSeat2.seatNum, seatMapId);
  expect(seat.seatNum).toBe(newSeat2.seatNum);
  expect(seat.price).toBe(newSeat2.price);
  expect(seat.availability).toBe(newSeat2.availability);
  expect(seat.seatMapId).toBe(seatMapId);
});

test("Get seat from DB fail", async () => {
  const newSeat2: model.SeatMap = generateSeatData();
  await model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability, seatMapId);
  await expect(model.getSeat(newSeat2.seatNum * 10, seatMapId)).rejects.toThrow();
});

test("Get all seats from DB success", async () => {
  const newSeat: model.SeatMap = generateSeatData();
  const newSeat2: model.SeatMap = generateSeatData();
  await model.addSeat(newSeat.seatNum, newSeat.price, newSeat.availability, seatMapId);
  await model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability, seatMapId);
  const seats = await model.getAllSeats();
  // Filter seats for this seatMapId only
  const filteredSeats = seats.filter((s) => s.seatMapId === seatMapId);
  expect(Array.isArray(filteredSeats)).toBe(true);
  expect(filteredSeats.length).toBe(2);
});

test("Update seat from DB success", async () => {
  const seat1 = { seatNum: 101, price: 2.5, availability: true };
  const seat2 = { seatNum: 102, price: 3.5, availability: false };

  await model.addSeat(seat1.seatNum, seat1.price, seat1.availability, seatMapId);
  await model.addSeat(seat2.seatNum, seat2.price, seat2.availability, seatMapId);

  const updated = await model.updateSeat(seat1.seatNum, false, seat1.price, seatMapId);
  expect(updated).toBe(true);
});

test("Update seat from DB fail", async () => {
  const newSeat = { seatNum: 999, price: 1.99, availability: true };

  await expect(
    model.updateSeat(newSeat.seatNum, false, newSeat.price, seatMapId)
  ).rejects.toThrow("Seat was not found");
});

test("Delete seat from DB success", async () => {
  const newSeat2: model.SeatMap = generateSeatData();
  await model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability, seatMapId);
  const deletedCount = await model.deleteSeat(newSeat2.seatNum, seatMapId);
  expect(deletedCount).toBe(1);
});

test("Delete seat from DB fail", async () => {
  const newSeat2: model.SeatMap = generateSeatData();
  await model.addSeat(newSeat2.seatNum, newSeat2.price, newSeat2.availability, seatMapId);
  await expect(model.deleteSeat(newSeat2.seatNum * 10, seatMapId)).rejects.toThrow();
});
