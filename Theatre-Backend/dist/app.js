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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const axios_1 = __importDefault(require("axios"));
const dotenv_1 = __importDefault(require("dotenv"));
const stripe_1 = __importDefault(require("stripe"));
const auth_1 = __importDefault(require("./auth"));
const userModel = __importStar(require("./models/userModelMongoDb"));
const showModel = __importStar(require("./models/showModelMondoDb"));
const seatMapModel = __importStar(require("./models/seatMapModelMongoDb"));
const transactionsModel = __importStar(require("./models/transactionsModelMongoDb"));
const qrcode_1 = __importDefault(require("qrcode"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const userController_1 = require("./controllers/userController");
const showController_1 = require("./controllers/showController");
const seatMapController_1 = require("./controllers/seatMapController");
const node_cron_1 = __importDefault(require("node-cron"));
const push_notification_utils_1 = require("./models/push_notification_utils");
const userModelMongoDb_1 = require("./models/userModelMongoDb");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY);
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_SECRET = process.env.PAYPAL_SECRET;
// MongoDB Connection
const userDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
const showDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
const seatMapDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
const transactionsDbUrl = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
seatMapModel.initialize(seatMapModel.dbName, false, seatMapDbUrl);
userModel.initialize(userModel.dbName, false, userDbUrl);
showModel.initialize(showModel.dbName, false, showDbUrl);
transactionsModel.initialize(transactionsModel.dbName, false, transactionsDbUrl);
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
app.post("/webhook", express_1.default.raw({ type: "application/json" }), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    const sig = req.headers["stripe-signature"];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    }
    catch (err) {
        console.error("Webhook signature failed:", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const customerEmail = (_b = session.customer_details) === null || _b === void 0 ? void 0 : _b.email;
        const metadata = session.metadata || {};
        const userId = metadata.userId || "defaultUser";
        const showId = metadata.showId || "defaultShow";
        const seatMapId = metadata.seatMapId || "seat001";
        const ticketId = `TICKET-${Math.floor(Math.random() * 100000)}`;
        if (!customerEmail) {
            console.error("No customer email found in session.");
            return res.status(400).send("Missing customer email.");
        }
        yield transactionsModel.addTransaction(userId, showId, customerEmail, [
            { seatMapId, ticketId },
        ]);
        const qrCodeData = yield generateQRCode(ticketId);
        yield sendTicketEmail(customerEmail, qrCodeData);
        console.log(" Ticket confirmation sent to:", customerEmail);
    }
    res.status(200).json({ received: true });
}));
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
app.use((0, cors_1.default)(corsOptions));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
// app.use(bodyParser.json());
app.use("/auth", auth_1.default);
// PayPal Config
app.get("/paypal-config", (req, res) => {
    res.json({ clientId: PAYPAL_CLIENT_ID });
});
// PayPal Access Token
app.post("/paypal/token", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const response = yield axios_1.default.post("https://api-m.sandbox.paypal.com/v1/oauth2/token", "grant_type=client_credentials", {
            auth: { username: PAYPAL_CLIENT_ID, password: PAYPAL_SECRET },
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });
        res.json(response.data);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: (_a = process.env.EMAIL_PASS) === null || _a === void 0 ? void 0 : _a.trim(),
    },
});
app.get("/", (req, res) => {
    res.status(200).json({ message: "Hello World From Rita" });
});
app.get("/stripe/session", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const sessionId = req.query.session_id;
    if (!sessionId) {
        return res.status(400).json({ error: "Missing session_id" });
    }
    try {
        const session = yield stripe.checkout.sessions.retrieve(sessionId, {
            expand: ["customer_details"],
        });
        res.json(session);
    }
    catch (error) {
        console.error("Error retrieving Stripe session:", error.message);
        res.status(500).json({ error: "Failed to retrieve session" });
    }
}));
// Stripe Payment Link Endpoint
app.post("/stripe/payment-link", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log("BODY:", req.body);
        const { email, seats = [], donation = 0, salesTax = 0, metadata = {}, } = req.body;
        if (!email || seats.length === 0) {
            return res
                .status(400)
                .json({ error: "Missing required fields: email or seats" });
        }
        const lineItems = [];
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
        const session = yield stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: lineItems,
            mode: "payment",
            customer_email: email,
            metadata,
            success_url: `${process.env.FRONTEND_URL}/confirmation?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL}/payment`,
        });
        res.json({ url: session.url });
    }
    catch (error) {
        console.error("Error creating Stripe session:", error);
        res.status(500).json({ error: error.message || "Internal Server Error" });
    }
}));
// Function to generate a QR code for the ticket
const generateQRCode = (ticketData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return yield qrcode_1.default.toDataURL(ticketData);
    }
    catch (error) {
        console.error("Error generating QR code:", error);
        throw error;
    }
});
// Send confirmation email with QR code
const sendTicketEmail = (email, qrCodeData) => __awaiter(void 0, void 0, void 0, function* () {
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
    yield transporter.sendMail(mailOptions);
});
app.post("/confirm-ticket", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, ticketId } = req.body;
    if (!email || !ticketId) {
        return res.status(400).json({ message: "Missing email or ticket ID" });
    }
    try {
        const qrCodeData = yield generateQRCode(ticketId);
        yield sendTicketEmail(email, qrCodeData);
        res.json({ message: "Ticket confirmed and QR code sent!" });
    }
    catch (error) {
        console.error("Error confirming ticket:", error);
        res.status(500).json({ error: "Failed to generate QR code" });
    }
}));
app.post("/verify-ticket", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { ticketId, seatMapId, price } = req.body;
    // Check if ticket exists in database
    const ticket = yield seatMapModel.getSeat(ticketId, seatMapId);
    if (!ticket) {
        return res.status(404).json({ message: "Invalid ticket" });
    }
    if (ticket.isUsed !== undefined && ticket.isUsed) {
        return res.status(400).json({ message: "Ticket already used" });
    }
    // Mark ticket as used and approve entry
    yield seatMapModel.updateSeat(ticketId, true, price, seatMapId);
    res.json({ message: "Ticket is valid. Entry approved!" });
}));
// User Authentication Routes
const authRouter = express_1.default.Router();
// User Registration
authRouter.post("/register", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { firstName, lastName, phoneNumber, username, password, email, role, } = req.body;
        const validRoles = ["admin", "ticket_person", "user"];
        if (!role || !validRoles.includes(role)) {
            return res.status(400).json({ message: "Invalid or missing role" });
        }
        const newUser = yield userModel.addUser(firstName, lastName, username, phoneNumber, password, email, role);
        res
            .status(201)
            .json({ message: "User registered successfully", user: newUser });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
const JWT_SECRET = process.env.JWT_SECRET || "your-fallback-secret";
// User Login
authRouter.post("/login", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const user = yield userModel.getSingleUserDetails(email);
        if (!user) {
            return res.status(400).json({ error: "Invalid credentials" });
        }
        // Check password using bcrypt
        const isMatch = yield bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid credentials" });
        }
        // Generate real JWT token
        const token = jsonwebtoken_1.default.sign({ email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "1h" });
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
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// Get All Users
authRouter.get("/users", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield userModel.getAllUserInformation();
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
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
authRouter.put("/update-user", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username, newData } = req.body;
        // Role validation before using it
        const validRoles = ["admin", "ticket_person", "user"];
        const { role } = newData;
        if (!role || !validRoles.includes(role)) {
            return res.status(400).json({ message: "Invalid or missing role" });
        }
        // Now it's safe to call replaceUser
        const success = yield userModel.replaceUser(username, newData.firstName, newData.lastName, newData.username, newData.phoneNumber, newData.password, newData.email, role);
        res.json({ message: "User updated successfully", success });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
// Delete User
authRouter.delete("/delete-user", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username } = req.body;
        const success = yield userModel.deleteUser(username);
        res.json({ message: "User deleted successfully", success });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
app.use("/auth", authRouter);
app.use("/users", userController_1.router);
app.use("/shows", showController_1.router);
//app.use("/shows", showRouter);
const seatRouter = express_1.default.Router();
/**
 * Add a new seat
 */
seatRouter.post("/add", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { seatNum, price, availability, seatMapId } = req.body;
        const newSeat = yield seatMapModel.addSeat(seatNum, price, availability, seatMapId);
        res.status(201).json({ message: "Seat added successfully", seat: newSeat });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
/**
 * Get a seat by seat number
 */
seatRouter.get("/:seatMapId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const seatMapId = parseInt(req.params.seatMapId);
    const seatNum = parseInt(req.query.seat);
    if (isNaN(seatNum) || isNaN(seatMapId)) {
        return res.status(400).json({ error: "Invalid seatMapId or seatNum" });
    }
    try {
        const seat = yield seatMapModel.getSeat(seatNum, seatMapId);
        res.json(seat);
    }
    catch (error) {
        res.status(404).json({ error: "Seat not found" });
    }
}));
/**
 * Get all seats
 */
seatRouter.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const seats = yield seatMapModel.getAllSeats();
        res.json(seats);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
/**
 * Update seat availability
 */
seatRouter.put("/update", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { seatNum, availability, price, seatMapId } = req.body;
        const updated = yield seatMapModel.updateSeat(seatNum, availability, price, seatMapId);
        res.json({ message: "Seat updated successfully", updatedCount: updated });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
/**
 * Delete a seat
 */
seatRouter.delete("/delete", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { seatNum, seatMapId } = req.body;
        const success = yield seatMapModel.deleteSeat(seatNum, seatMapId);
        if (success) {
            res.json({ message: "Seat deleted successfully" });
        }
        else {
            res.status(404).json({ error: "Seat not found" });
        }
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}));
app.use("/seats", seatRouter);
app.use(seatMapController_1.routeRoot, seatMapController_1.router);
const transactionsRouter = express_1.default.Router();
// Route to handle ticket purchases
transactionsRouter.post("/purchase-ticket", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId, showId, email, seats } = req.body;
    if (!userId || !showId || !email || !seats || seats.length === 0) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    try {
        const transaction = yield transactionsModel.addTransaction(userId, showId, email, seats);
        res.json({ message: "Tickets purchased successfully!", transaction });
    }
    catch (error) {
        const err = error; // Type assertion
        res.status(500).json({ error: err.message || "Internal server error" });
    }
}));
// Route to check in a ticket
transactionsRouter.post("/check-in", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { ticketId } = req.body;
    if (!ticketId) {
        return res.status(400).json({ message: "Missing ticket ID" });
    }
    try {
        yield transactionsModel.checkInTicket(ticketId);
        res.json({ message: "Check-in successful!" });
    }
    catch (error) {
        const err = error; // Type assertion
        res.status(400).json({ error: err.message || "Error checking in ticket" });
    }
}));
// Route to get all tickets for a show
transactionsRouter.get("/tickets/:showId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { showId } = req.params;
    try {
        const tickets = yield transactionsModel.getTicketsForShow(showId);
        res.json(tickets);
    }
    catch (error) {
        const err = error; // Type assertion
        res
            .status(500)
            .json({ error: err.message || "Error retrieving tickets" });
    }
}));
// Route to get all occupied seats for a show
transactionsRouter.get("/occupied-seats/:showId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { showId } = req.params;
    try {
        const occupiedSeats = yield transactionsModel.getOccupiedSeats(showId);
        res.json({ occupiedSeats });
    }
    catch (error) {
        const err = error; // Type assertion
        res
            .status(500)
            .json({ error: err.message || "Error retrieving occupied seats" });
    }
}));
app.use("/transactions", transactionsRouter);
node_cron_1.default.schedule("0 * * * *", () => __awaiter(void 0, void 0, void 0, function* () {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const shows = yield (0, push_notification_utils_1.getShowsStartingAt)(in24h);
    for (const show of shows) {
        const users = yield (0, push_notification_utils_1.getUsersByShowId)(show._id.toString());
        for (const user of users) {
            if (user.fcmToken) {
                yield (0, push_notification_utils_1.sendShowReminder)(user.fcmToken, show.showName, show.startDate.toLocaleTimeString());
            }
        }
    }
}));
app.post("/save-fcm-token", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, token } = req.body;
    if (!email || !token) {
        return res.status(400).json({ error: "Missing email or token" });
    }
    try {
        const users = (0, userModelMongoDb_1.getCollection)();
        const result = yield users.updateOne({ email }, { $set: { fcmToken: token } }, { upsert: false });
        if (result.modifiedCount === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json({ message: "FCM token saved successfully!" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to save token" });
    }
}));
app.post("/save-token", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, token } = req.body;
    if (!email || !token)
        return res.status(400).json({ message: "Missing email or token" });
    yield userModel.saveFCMToken(email, token);
    res.json({ message: "FCM token saved" });
}));
// Start Server
if (process.env.NODE_ENV !== "test") {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
app.post("/save-preferences", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, reminderOptIn, announcementOptIn } = req.body;
    if (!email) {
        return res.status(400).json({ error: "Missing email" });
    }
    try {
        const users = (0, userModelMongoDb_1.getCollection)();
        yield users.updateOne({ email }, {
            $set: {
                reminderOptIn: !!reminderOptIn,
                announcementOptIn: !!announcementOptIn,
            },
        }, { upsert: false });
        res.json({ message: "Preferences saved!" });
    }
    catch (err) {
        console.error("Error saving preferences:", err);
        res.status(500).json({ error: "Failed to save preferences" });
    }
}));
exports.default = app;
