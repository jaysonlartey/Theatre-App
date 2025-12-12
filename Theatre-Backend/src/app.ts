import express, { Request, Response, NextFunction } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import Stripe from "stripe";
import sendEmail from "./emailService";
import router from "./auth";
import * as userModel from "./models/userModelMongoDb";
import * as showModel from "./models/showModelMondoDb";
import * as seatMapModel from "./models/seatMapModelMongoDb";
import * as transactionsModel from "./models/transactionsModelMongoDb";
import { validateShow } from "./models/validateUtils";
import QRCode from "qrcode";
import nodemailer from "nodemailer";
import {
  router as userRouter,
  routeRoot as userRoot,
} from "./controllers/userController";
import {
  router as importedShowRouter,
  routeRoot as showRoot,
} from "./controllers/showController";
import {
  router as importedSeatRouter,
  routeRoot as seatRoot,
} from "./controllers/seatMapController";
import cron from "node-cron";
import {
  sendShowReminder,
  getUsersByShowId,
  getShowsStartingAt,
  saveFCMToken,
} from "./models/push_notification_utils";
import * as pushUtils from "./models/push_notification_utils";
import { getCollection as getUsersCollection } from "./models/userModelMongoDb";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

dotenv.config();

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID as string;
const PAYPAL_SECRET = process.env.PAYPAL_SECRET as string;

// MongoDB Connection
const userDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
const showDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
const seatMapDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
const transactionsDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
seatMapModel.initialize(seatMapModel.dbName, false, seatMapDbUrl);
userModel.initialize(userModel.dbName, false, userDbUrl);
showModel.initialize(showModel.dbName, false, showDbUrl);
transactionsModel.initialize(
  transactionsModel.dbName,
  false,
  transactionsDbUrl
);

// Middleware
const corsOptions = {
  origin: [
    "https://jactheatre.com",
    "http://localhost:5173",
    "https://jactheatrefrontend.onrender.com",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"] as string;
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret!);
    } catch (err: any) {
      console.error("Webhook signature failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const customerEmail = session.customer_details?.email;
      const metadata = session.metadata || {};
      const userId = metadata.userId || "defaultUser";
      const showId = metadata.showId || "defaultShow";
      const seatMapId = metadata.seatMapId || "seat001";
      const ticketId = `TICKET-${Math.floor(Math.random() * 100000)}`;

      if (!customerEmail) {
        console.error("No customer email found in session.");
        return res.status(400).send("Missing customer email.");
      }

      await transactionsModel.addTransaction(userId, showId, customerEmail, [
        { seatMapId, ticketId },
      ]);

      const qrCodeData = await generateQRCode(ticketId);
      await sendTicketEmail(customerEmail, qrCodeData);

      console.log(" Ticket confirmation sent to:", customerEmail);
    }

    res.status(200).json({ received: true });
  }
);

// Routes

// app.use((req, res, next) => {
//     res.header("Access-Control-Allow-Origin", "https://www.jactheatre.com");

 

//     res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
//     res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

//     if (req.method === "OPTIONS") {
//         return res.status(200).end();
//     }

//     next();
// });

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
// app.use(bodyParser.json());
app.use("/auth", router);

// PayPal Config
app.get("/paypal-config", (req: Request, res: Response) => {
  res.json({ clientId: PAYPAL_CLIENT_ID });
});

// PayPal Access Token
app.post("/paypal/token", async (req: Request, res: Response) => {
  try {
    const response = await axios.post(
      "https://api-m.sandbox.paypal.com/v1/oauth2/token",
      "grant_type=client_credentials",
      {
        auth: { username: PAYPAL_CLIENT_ID, password: PAYPAL_SECRET },
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );
    res.json(response.data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS?.trim(),
  },
});
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ message: "Hello World From Rita" });
});
app.get("/stripe/session", async (req: Request, res: Response) => {
  const sessionId = req.query.session_id as string;

  if (!sessionId) {
    return res.status(400).json({ error: "Missing session_id" });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["customer_details"],
    });

    res.json(session);
  } catch (error: any) {
    console.error("Error retrieving Stripe session:", error.message);
    res.status(500).json({ error: "Failed to retrieve session" });
  }
});
// Stripe Payment Link Endpoint
app.post("/stripe/payment-link", async (req: Request, res: Response) => {
  try {
    console.log("BODY:", req.body);
    const {
      email,
      seats = [],
      donation = 0,
      salesTax = 0,
      metadata = {},
    } = req.body;

    if (!email || seats.length === 0) {
      return res
        .status(400)
        .json({ error: "Missing required fields: email or seats" });
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    for (const seat of seats) {
      lineItems.push({
        price_data: {
          currency: "cad",
          product_data: {
            name: `Seat ${seat.seatMapId}`,
          },
          unit_amount: Math.round(seat.price * 100),
        },
        quantity: 1,
      });
    }
    if (salesTax > 0) {
      lineItems.push({
        price_data: {
          currency: "cad",
          product_data: {
            name: "Sales Tax (10%)",
          },
          unit_amount: Math.round(salesTax * 100),
        },
        quantity: 1,
      });
    }
    // add donation
    if (donation > 0) {
      lineItems.push({
        price_data: {
          currency: "cad",
          product_data: {
            name: "Donation",
          },
          unit_amount: Math.round(donation * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      customer_email: email,
      metadata,
      success_url: `${process.env.FRONTEND_URL}/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment`,
    });

    res.json({ url: session.url });
  } catch (error: any) {
    console.error("Error creating Stripe session:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Function to generate a QR code for the ticket
const generateQRCode = async (ticketData: string): Promise<string> => {
  try {
    return await QRCode.toDataURL(ticketData);
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw error;
  }
};

// Send confirmation email with QR code
const sendTicketEmail = async (email: string, qrCodeData: string) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Ticket Confirmation 🎟️",
    html: `
            <h2>Thank you for your purchase!</h2>
            <p>Show this QR code at the entrance:</p>
            <img src="${qrCodeData}" alt="Ticket QR Code" />
        `,
  };

  await transporter.sendMail(mailOptions);
};

app.post("/confirm-ticket", async (req, res) => {
  const { email, ticketId } = req.body;

  if (!email || !ticketId) {
    return res.status(400).json({ message: "Missing email or ticket ID" });
  }

  try {
    const qrCodeData = await generateQRCode(ticketId);
    await sendTicketEmail(email, qrCodeData);

    res.json({ message: "Ticket confirmed and QR code sent!" });
  } catch (error) {
    console.error("Error confirming ticket:", error);
    res.status(500).json({ error: "Failed to generate QR code" });
  }
});

app.post("/verify-ticket", async (req, res) => {
  const { ticketId, seatMapId, price } = req.body;

  // Check if ticket exists in database
  const ticket = await seatMapModel.getSeat(ticketId, seatMapId);

  if (!ticket) {
    return res.status(404).json({ message: "Invalid ticket" });
  }

  if (ticket.isUsed !== undefined && ticket.isUsed) {
    return res.status(400).json({ message: "Ticket already used" });
  }

  // Mark ticket as used and approve entry
  await seatMapModel.updateSeat(ticketId, true, price, seatMapId);

  res.json({ message: "Ticket is valid. Entry approved!" });
});

// User Authentication Routes
const authRouter = express.Router();

// User Registration
authRouter.post("/register", async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      phoneNumber,
      username,
      password,
      email,
      role,
    } = req.body;
    const validRoles = ["admin", "ticket_person", "user"];
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid or missing role" });
    }
    const newUser = await userModel.addUser(
      firstName,
      lastName,
      username,
      phoneNumber,
      password,
      email,
      role as "admin" | "ticket_person" | "user"
    );

    res
      .status(201)
      .json({ message: "User registered successfully", user: newUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


const JWT_SECRET = process.env.JWT_SECRET || "your-fallback-secret";
// User Login
authRouter.post("/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      const user = await userModel.getSingleUserDetails(email);
      if (!user) {
        return res.status(400).json({ error: "Invalid credentials" });
      }
  
      // Check password using bcrypt
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: "Invalid credentials" });
      }
  
      // Generate real JWT token
      const token = jwt.sign(
        { email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "1h" }
      );
            res.json({
              token,
              role: user.role,
              user: {
                firstName: user.firstName,
                lastName: user.lastName,
                username: user.username,
                phoneNumber: user.phoneNumber,
                email: user.email
                // (Never send back the password)
              },
            });
          } catch (error: any) {
            res.status(500).json({ error: error.message });
          }
});

// Get All Users
authRouter.get("/users", async (req: Request, res: Response) => {
  try {
    const users = await userModel.getAllUserInformation();
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update User
// authRouter.put("/update-user", async (req: Request, res: Response) => {
//     try {
//         const { username, newData } = req.body;
//         const success = await userModel.replaceUser(username, newData.firstName, newData.lastName, newData.username, newData.password, newData.email, newData.role);
//         res.json({ message: "User updated successfully", success });
//     } catch (error: any) {
//         res.status(500).json({ error: error.message });
//     }
// });
authRouter.put("/update-user", async (req: Request, res: Response) => {
  try {
    const { username, newData } = req.body;

    // Role validation before using it
    const validRoles = ["admin", "ticket_person", "user"];
    const { role } = newData;

    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid or missing role" });
    }

    // Now it's safe to call replaceUser
    const success = await userModel.replaceUser(
      username,
      newData.firstName,
      newData.lastName,
      newData.username,
      newData.phoneNumber,
      newData.password,
      newData.email,
      role as "admin" | "ticket_person" | "user"
    );

    res.json({ message: "User updated successfully", success });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete User
authRouter.delete("/delete-user", async (req: Request, res: Response) => {
  try {
    const { username } = req.body;
    const success = await userModel.deleteUser(username);
    res.json({ message: "User deleted successfully", success });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.use("/auth", authRouter);

app.use("/users", userRouter);
app.use("/shows", importedShowRouter);

//app.use("/shows", showRouter);

const seatRouter = express.Router();

/**
 * Add a new seat
 */
seatRouter.post("/add", async (req: Request, res: Response) => {
  try {
    const { seatNum, price, availability, seatMapId } = req.body;
    const newSeat = await seatMapModel.addSeat(seatNum, price, availability, seatMapId);
    res.status(201).json({ message: "Seat added successfully", seat: newSeat });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Get a seat by seat number
 */
seatRouter.get("/:seatMapId", async (req: Request, res: Response) => {
    const seatMapId = parseInt(req.params.seatMapId);
  const seatNum = parseInt(req.query.seat as string);
  if (isNaN(seatNum) || isNaN(seatMapId)) {
    return res.status(400).json({ error: "Invalid seatMapId or seatNum" });
  }
    try {
        const seat = await seatMapModel.getSeat(seatNum, seatMapId);
        res.json(seat);
    } catch (error: any) {
        res.status(404).json({ error: "Seat not found" });
    }
});

/**
 * Get all seats
 */
seatRouter.get("/", async (req: Request, res: Response) => {
  try {
    const seats = await seatMapModel.getAllSeats();
    res.json(seats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Update seat availability
 */
seatRouter.put("/update", async (req: Request, res: Response) => {
  try {
       const { seatNum, availability, price, seatMapId  } = req.body;
        const updated = await seatMapModel.updateSeat(seatNum, availability, price, seatMapId );
    res.json({ message: "Seat updated successfully", updatedCount: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Delete a seat
 */
seatRouter.delete("/delete", async (req: Request, res: Response) => {
  try {
        const { seatNum, seatMapId  } = req.body;
        const success = await seatMapModel.deleteSeat(seatNum, seatMapId );
    if (success) {
      res.json({ message: "Seat deleted successfully" });
    } else {
      res.status(404).json({ error: "Seat not found" });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.use("/seats", seatRouter);
app.use(seatRoot, importedSeatRouter);

const transactionsRouter = express.Router();

// Route to handle ticket purchases
transactionsRouter.post(
  "/purchase-ticket",
  async (req: Request, res: Response) => {
    const { userId, showId, email, seats } = req.body;

    if (!userId || !showId || !email || !seats || seats.length === 0) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    try {
      const transaction = await transactionsModel.addTransaction(
        userId,
        showId,
        email,
        seats
      );
      res.json({ message: "Tickets purchased successfully!", transaction });
    } catch (error: unknown) {
      const err = error as Error; // Type assertion
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  }
);

// Route to check in a ticket
transactionsRouter.post("/check-in", async (req: Request, res: Response) => {
  const { ticketId } = req.body;

  if (!ticketId) {
    return res.status(400).json({ message: "Missing ticket ID" });
  }

  try {
    await transactionsModel.checkInTicket(ticketId);
    res.json({ message: "Check-in successful!" });
  } catch (error: unknown) {
    const err = error as Error; // Type assertion
    res.status(400).json({ error: err.message || "Error checking in ticket" });
  }
});

// Route to get all tickets for a show
transactionsRouter.get(
  "/tickets/:showId",
  async (req: Request, res: Response) => {
    const { showId } = req.params;
    try {
      const tickets = await transactionsModel.getTicketsForShow(showId);
      res.json(tickets);
    } catch (error: unknown) {
      const err = error as Error; // Type assertion
      res
        .status(500)
        .json({ error: err.message || "Error retrieving tickets" });
    }
  }
);

// Route to get all occupied seats for a show
transactionsRouter.get(
  "/occupied-seats/:showId",
  async (req: Request, res: Response) => {
    const { showId } = req.params;
    try {
      const occupiedSeats = await transactionsModel.getOccupiedSeats(showId);
      res.json({ occupiedSeats });
    } catch (error: unknown) {
      const err = error as Error; // Type assertion
      res
        .status(500)
        .json({ error: err.message || "Error retrieving occupied seats" });
    }
  }
);

app.use("/transactions", transactionsRouter);

cron.schedule("0 * * * *", async () => {
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const shows = await getShowsStartingAt(in24h);

  for (const show of shows) {
    const users = await getUsersByShowId(show._id.toString());
    for (const user of users) {
      if (user.fcmToken) {
        await sendShowReminder(
          user.fcmToken,
          show.showName,
          show.startDate.toLocaleTimeString()
        );
      }
    }
  }
});
app.post("/save-fcm-token", async (req, res) => {
  const { email, token } = req.body;

  if (!email || !token) {
    return res.status(400).json({ error: "Missing email or token" });
  }

  try {
    const users = getUsersCollection();
    const result = await users.updateOne(
      { email },
      { $set: { fcmToken: token } },
      { upsert: false }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "FCM token saved successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save token" });
  }
});

app.post("/save-token", async (req: Request, res: Response) => {
  const { email, token } = req.body;
  if (!email || !token)
    return res.status(400).json({ message: "Missing email or token" });

  await userModel.saveFCMToken(email, token);
  res.json({ message: "FCM token saved" });
});
// Start Server
if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

app.post("/save-preferences", async (req: Request, res: Response) => {
  const { email, reminderOptIn, announcementOptIn } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Missing email" });
  }

  try {
    const users = getUsersCollection();
    await users.updateOne(
      { email },
      {
        $set: {
          reminderOptIn: !!reminderOptIn,
          announcementOptIn: !!announcementOptIn,
        },
      },
      { upsert: false }
    );
    res.json({ message: "Preferences saved!" });
  } catch (err) {
    console.error("Error saving preferences:", err);
    res.status(500).json({ error: "Failed to save preferences" });
  }
});

export default app;
