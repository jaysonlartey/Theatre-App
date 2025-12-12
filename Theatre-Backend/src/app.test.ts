import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import app from "./app"; 
import * as seatMapModel from './models/seatMapModelMongoDb';
import * as userModel from "../src/models/userModelMongoDb";
import { defineConfig } from 'vitest/config'
import { MongoMemoryServer } from "mongodb-memory-server";
let mongod: MongoMemoryServer;

beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await seatMapModel.initialize("seat_test_db", true, uri);
  });
  
  afterAll(async () => {
    await mongod.stop();
  });
  const seatMapId = 1; // Fixed seatMapId for all tests

defineConfig({
    test: {
      setupFiles: ['./vitest.setup.ts'], 
      testTimeout: 10000,
    },
  });
  
describe("JAC Theatre API", () => {
  // Root route
  it("GET / should return Hello World", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Hello World From Rita");
  });

  // Stripe payment link
  it("POST /stripe/payment-link should return a test link", async () => {
    const res = await request(app).post("/stripe/payment-link").send({
      email: "test@example.com",
      seats: [{ seatMapId: "S1", price: 20 }],
      donation: 5,
      salesTax: 2,
      metadata: { userId: "testuser" }
    });
    
  
  
    expect(res.status).toBe(200);
    expect(res.body.url).toContain("https://");
  });
  
  // PayPal config
  it("GET /paypal-config should return clientId", async () => {
    const res = await request(app).get("/paypal-config");
    expect(res.status).toBe(200);
    expect(res.body.clientId).toBeDefined();
  });

  // Seats: Add seat
  it("POST /seats/add should add a seat", async () => {
    const res = await request(app).post("/seats/add").send({
      seatNum: Math.floor(Math.random() * 1000) + 1,
      price: 10.99,
      availability: true
    });

    expect(res.status).toBe(201);
    expect(res.body.seat).toBeDefined();
    expect(res.body.message).toContain("Seat added");
  });
});

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await seatMapModel.initialize("seat_test_db", true, uri);
    await userModel.initialize(userModel.dbName, true, uri);
  
    await userModel.addUser({
      firstName: "Test",
      lastName: "User",
      username: "testuser",
      password: "Password123!",
      email: "testuser@example.com",
      role: "user"
    });
  

    await seatMapModel.addSeat(9876, 20.00, true, 1);
  });
    
beforeAll(async () => {
    await userModel.initialize(userModel.dbName, true, process.env.MONGODB_TEST_URI!); // Use test DB URL
  })
describe("FCM Token Saving", () => {
    it("should save the FCM token for a user", async () => {
      const res = await request(app)
        .post("/save-token")
        .send({
          email: "testuser@example.com",
          token: "sampleFCMToken12345"
        });
  
      expect(res.status).toBe(200);
      expect(res.body.message).toBe("FCM token saved");
    });
  
    it("should fail if email or token is missing", async () => {
      const res = await request(app)
        .post("/save-token")
        .send({ email: "testuser@example.com" });
  
      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Missing email or token");
    });
  });

  vi.mock("qrcode", () => {
    return {
      default: {
        toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,MockQRCode")
      }
    };
  });

  describe("QR Code Ticket Confirmation", () => {
    it("should generate and send QR code email", async () => {
      const res = await request(app)
        .post("/confirm-ticket")
        .send({
          email: "qrtest@example.com",
          ticketId: "TICKET-9876"
        });
  
      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Ticket confirmed and QR code sent!");
    });
  
    it("should fail when missing email or ticketId", async () => {
      const res = await request(app).post("/confirm-ticket").send({});
      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Missing email or ticket ID");
    });
  });

  describe("Ticket Transactions", () => {
    it("should purchase a ticket and return a confirmation", async () => {
      const res = await request(app)
        .post("/transactions/purchase-ticket")
        .send({
          userId: "user123",
          showId: "show456",
          email: "buyer@example.com",
          seats: [{ seatMapId: "seat123", ticketId: "TICKET-9999" }]
        });
  
      expect(res.status).toBe(200);
      expect(res.body.message).toContain("Tickets purchased");
      expect(res.body.transaction).toBeDefined();
    });
  
    it("should fail when missing fields", async () => {
      const res = await request(app)
        .post("/transactions/purchase-ticket")
        .send({ userId: "user123" });
  
      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Missing required fields");
    });
  });
