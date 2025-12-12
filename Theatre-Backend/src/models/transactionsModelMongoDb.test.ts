import { describe, it, beforeAll, afterAll, expect } from "vitest";
import * as transactionsModel from "./transactionsModelMongoDb";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await transactionsModel.initialize("test_transactions_db", true, uri);
});

afterAll(async () => {
  await transactionsModel.close();
  await mongod.stop();
});

describe("Transactions Model", () => {
  const testUserId = "user123";
  const testShowId = "show123";
  const testEmail = "test@example.com";
  const testSeats = [
    { seatMapId: "seat001", ticketId: "TICKET-001" },
    { seatMapId: "seat002", ticketId: "TICKET-002" },
  ];

  it("should add a transaction", async () => {
    const transaction = await transactionsModel.addTransaction(
      testUserId,
      testShowId,
      testEmail,
      testSeats
    );

    expect(transaction.userId).toBe(testUserId);
    expect(transaction.seats).toHaveLength(2);
    expect(transaction.seats[0].checkedIn).toBe(false);
  });

  it("should check in a ticket", async () => {
    const result = await transactionsModel.checkInTicket("TICKET-001");
    expect(result).toBe(true);
  });

  it("should fail to check in the same ticket again", async () => {
    try {
      await transactionsModel.checkInTicket("TICKET-001");
    } catch (error: any) {
      expect(error.message).toContain("Ticket is either invalid or already checked in");
    }
  });

  it("should get all tickets for a show", async () => {
    const tickets = await transactionsModel.getTicketsForShow(testShowId);
    expect(tickets).toHaveLength(1);
    expect(tickets[0].showId).toBe(testShowId);
  });

  it("should get all tickets by a user", async () => {
    const tickets = await transactionsModel.getTicketsByUser(testUserId);
    expect(tickets).toHaveLength(1);
    expect(tickets[0].userId).toBe(testUserId);
  });

  it("should get all occupied seats for a show", async () => {
    const occupiedSeats = await transactionsModel.getOccupiedSeats(testShowId);
    expect(occupiedSeats).toContain("seat001");
    expect(occupiedSeats).toContain("seat002");
  });
});
