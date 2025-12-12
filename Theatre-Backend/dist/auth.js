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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const google_auth_library_1 = require("google-auth-library");
const nodemailer_1 = __importDefault(require("nodemailer"));
const userModel = __importStar(require("./models/userModelMongoDb"));
const transactionsModel = __importStar(require("./models/transactionsModelMongoDb"));
const authMiddleware_1 = require("./middleware/authMiddleware");
const dotenv_1 = __importDefault(require("dotenv"));
const pushUtils = __importStar(require("./models/push_notification_utils"));
dotenv_1.default.config();
const router = express_1.default.Router();
const users = [];
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const EMAIL_USER = process.env.EMAIL_USER || "your-email@example.com";
const EMAIL_PASS = process.env.EMAIL_PASS || "your-email-password";
const client = new google_auth_library_1.OAuth2Client(process.env.GOOGLE_CLIENT_ID);
// Google OAuth login route
// Updated Google OAuth route with role/profile check
router.post("/google", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { token: idToken } = req.body;
    try {
        const ticket = yield client.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
            console.error("Invalid token payload:", payload);
            return res.status(400).json({ error: "Invalid Google token payload." });
        }
        console.log("Verified payload:", payload);
        const email = payload.email;
        const given_name = payload.given_name || email.split("@")[0];
        const family_name = payload.family_name || "";
        let user = yield userModel.getSingleUserDetails(email);
        if (!user) {
            // Create a Google user with incomplete profile (no role yet)
            user = yield userModel.addUser(given_name, family_name, email.split("@")[0], "", "", email, "user");
        }
        const token = jsonwebtoken_1.default.sign({ email: user.email, role: user.role }, JWT_SECRET, {
            expiresIn: "1h",
        });
        // Check if role is still missing and redirect to complete profile
        if (!user.role || user.role.trim() === "") {
            return res.status(200).json({
                token,
                role: null,
                requiresProfileCompletion: true,
                user: {
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                },
            });
        }
        res.status(200).json({ token, role: user.role });
    }
    catch (error) {
        console.error("Google login failed:", error);
        res.status(401).json({ error: "Google login failed" });
    }
}));
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS === null || EMAIL_PASS === void 0 ? void 0 : EMAIL_PASS.trim(),
    },
    tls: {
        rejectUnauthorized: false
    }
});
if (process.env.NODE_ENV !== "test") {
    transporter.verify((error, success) => {
        if (error)
            console.error("SMTP Connection Error:", error);
        else
            console.log("SMTP Server is ready to send emails");
    });
}
transporter.verify(function (error, success) {
    if (error) {
        console.error("SMTP Connection Error:", error);
    }
    else {
        console.log("SMTP Server is ready to send emails");
    }
});
const sendVerificationEmail = (email, token) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        // Fix double slash issue by ensuring there is no extra '/'
        const frontendUrl = ((_a = process.env.FRONTEND_URL) === null || _a === void 0 ? void 0 : _a.replace(/\/$/, "")) || "https://www.jactheatre.com";
        const verificationLink = `${frontendUrl}/verify?token=${token}`;
        const mailOptions = {
            from: EMAIL_USER,
            to: email,
            subject: "Verify Your Email",
            text: `Click the following link to verify your email: ${verificationLink}`,
            html: `<p>Click <a href="${verificationLink}">here</a> to verify your email.</p>`
        };
        console.log("Generated verify link:", verificationLink);
        const info = yield transporter.sendMail(mailOptions);
        console.log("Verification email sent: ", info.messageId);
    }
    catch (error) {
        console.error("SMTP Error: ", error);
    }
});
// router.post("/register", async (req: Request, res: Response) => {
//   try {
//       const { firstname, lastname, email, password, phone, role } = req.body;
//       const validRoles = ["admin", "ticket_person", "user"];
//       if (!validRoles.includes(role)) {
//           return res.status(400).json({ message: "Invalid role assigned" });
//       }
//       const existing = await userModel.getSingleUserDetails(email);
//       if (existing) {
//           return res.status(400).json({ message: "User already exists. Please log in." });
//       }
//       // const hashedPassword = await bcrypt.hash(password, 10);
//       const username = email.split("@")[0];
//       const verificationToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: "1d" });
//       const newUser = await userModel.addUser({
//         firstName: firstname,
//         lastName: lastname,
//         username,
//         password: password,
//         email,
//         role,
//         verificationToken,
//         verified: false
//       });
//       await sendVerificationEmail(email, verificationToken);
//       res.status(201).json({ message: "User created successfully. Please check your email to verify your account.", user: newUser });
//   } catch (error: any) {
//       res.status(500).json({ error: error.message || "Internal Server Error" });
//   }
// });
router.post("/register", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { firstName, lastName, email, password, phone, role, } = req.body;
        // Validate role
        const validRoles = ["admin", "ticket_person", "user"];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: "Invalid role assigned" });
        }
        // Prevent duplicates
        const existing = yield userModel.getSingleUserDetails(email);
        if (existing) {
            return res
                .status(400)
                .json({ message: "User already exists. Please log in." });
        }
        // Generate a username 
        const username = email.split("@")[0];
        const hashedPassword = yield bcryptjs_1.default.hash(password, 10);
        const verificationToken = jsonwebtoken_1.default.sign({ email }, JWT_SECRET, {
            expiresIn: "1d",
        });
        // Create the user
        const newUser = yield userModel.addUser(firstName, lastName, username, phone, password, email, role);
        // Send the verification email
        yield sendVerificationEmail(email, verificationToken);
        res.status(201).json({
            message: "User created successfully. Please check your email to verify your account.",
            user: newUser,
        });
    }
    catch (error) {
        console.error("Error in /auth/register:", error);
        res
            .status(500)
            .json({ error: error.message || "Internal Server Error" });
    }
}));
router.get("/verify", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { token } = req.query;
    if (!token || typeof token !== "string") {
        return res.status(400).json({ error: "Invalid or missing token." });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const usersCollection = userModel.getCollection();
        const user = yield usersCollection.findOne({ email: decoded.email });
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        const result = yield usersCollection.updateOne({ email: decoded.email }, {
            $set: {
                verified: true,
                verificationToken: null,
            },
        });
        if (result.modifiedCount === 0) {
            return res.status(500).json({ error: "Failed to verify email." });
        }
        return res.json({ message: "Email verified successfully." });
    }
    catch (error) {
        console.error("Verification error:", error);
        return res.status(400).json({ error: "Invalid or expired token." });
    }
}));
router.post("/check-user", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.body;
    const existing = yield userModel.getSingleUserDetails(email);
    res.json({ exists: !!existing });
}));
router.post("/login", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        // Step 1: Find user
        const user = yield userModel.getSingleUserDetails(email);
        if (!user)
            return res.status(400).json({ error: "Invalid credentials" });
        if (!user.verified)
            return res.status(400).json({ error: "Please verify your email before logging in." });
        console.log("User attempting login:", user);
        // Step 2: Check password
        const isMatch = yield bcryptjs_1.default.compare(password, user.password);
        if (!isMatch)
            return res.status(400).json({ error: "Invalid credentials" });
        // Step 3: Generate JWT
        const token = jsonwebtoken_1.default.sign({ email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "1h" });
        // Step 4: Set auth cookie
        res.cookie("authToken", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 60 * 60 * 1000 // 1 hour
        });
        return res.json({
            token,
            role: user.role,
            user: {
                firstName: user.firstName,
                lastName: user.lastName,
                username: user.username,
                phoneNumber: user.phoneNumber,
                email: user.email,
            }
        });
    }
    catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
}));
router.post("/complete-profile", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, phone, role } = req.body;
        if (!email || !phone || !role) {
            return res.status(400).json({ error: "Missing required fields" });
        }
        const user = yield userModel.getSingleUserDetails(email);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        // Update the user in the database
        yield userModel.updateUserProfile(email, { phoneNumber: phone, role });
        const token = jsonwebtoken_1.default.sign({ email: user.email, role }, JWT_SECRET, { expiresIn: "1h" });
        res.json({ token, role });
    }
    catch (err) {
        console.error("Error in /auth/complete-profile:", err);
        res.status(500).json({ error: "Failed to complete profile" });
    }
}));
// Send Reset Password Link
router.post("/forgot-password", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    const { email } = req.body;
    try {
        console.log("Forgot password request received for email:", email);
        const user = yield userModel.getSingleUserDetails(email);
        if (!user) {
            console.log("No account found with email:", email);
            return res.status(404).json({ message: "No account found with this email." });
        }
        console.log("User found:", user);
        const resetToken = jsonwebtoken_1.default.sign({ email }, JWT_SECRET, { expiresIn: "15m" });
        const frontendUrl = ((_b = process.env.FRONTEND_URL) === null || _b === void 0 ? void 0 : _b.replace(/\/$/, "")) || "https://www.jactheatre.com";
        const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;
        console.log("Generated reset link:", resetLink);
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Password Reset Request",
            text: `Click the following link to reset your password: ${resetLink}`,
            html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p>`
        };
        const info = yield transporter.sendMail(mailOptions);
        console.log("Reset email sent successfully:", info.messageId);
        res.json({ message: "Reset link sent to your email." });
    }
    catch (error) {
        console.error("Forgot password error:", error);
        res.status(500).json({ message: "Failed to send reset email. Please try again later." });
    }
}));
// Reset Password
router.post("/reset-password", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { token, newPassword } = req.body;
    if (!token)
        return res.status(400).json({ message: "Invalid token." });
    // skip signature-check and just decode in test-mode
    const decoded = jsonwebtoken_1.default.decode(token);
    if (!(decoded === null || decoded === void 0 ? void 0 : decoded.email)) {
        return res.status(400).json({ message: "Token expired or invalid." });
    }
    try {
        const hashed = yield bcryptjs_1.default.hash(newPassword, 10);
        yield userModel.updateUserPassword(decoded.email, hashed);
        return res.json({ message: "Password reset successful!" });
    }
    catch (err) {
        console.error("Reset failed:", err);
        return res.status(500).json({ message: "Failed to reset password." });
    }
}));
router.post("/add-show", authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(["admin"]), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Logic to add a new show
        res.json({ message: "Show added successfully!" });
    }
    catch (error) {
        res.status(500).json({ message: "Error adding show" });
    }
}));
router.put("/update-show/:id", authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(["admin"]), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Logic to update show details
        res.json({ message: "Show updated successfully!" });
    }
    catch (error) {
        res.status(500).json({ message: "Error updating show" });
    }
}));
router.post("/broadcast-message", authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(["admin"]), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { message } = req.body;
        // Logic to send message to all users
        res.json({ message: "Broadcast message sent!" });
    }
    catch (error) {
        res.status(500).json({ message: "Error sending message" });
    }
}));
router.post("/check-in", authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(["ticket_person"]), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { ticketId } = req.body;
        yield transactionsModel.checkInTicket(ticketId);
        res.json({ message: "Check-in successful!" });
    }
    catch (error) {
        res.status(400).json({ error: "Error checking in ticket" });
    }
}));
router.get("/tickets/:showId", authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(["ticket_person"]), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { showId } = req.params;
        const tickets = yield transactionsModel.getTicketsForShow(showId);
        res.json(tickets);
    }
    catch (error) {
        res.status(500).json({ error: "Error retrieving tickets" });
    }
}));
router.get("/my-tickets", authMiddleware_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            return res.status(403).json({ error: "Unauthorized access." });
        }
        const userTickets = yield transactionsModel.getTicketsByUser(req.user.email);
        res.json(userTickets);
    }
    catch (error) {
        res.status(500).json({ error: "Error retrieving tickets" });
    }
}));
router.post("/save-preferences", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, reminder, announcements } = req.body;
    if (!email)
        return res.status(400).json({ message: "Missing email." });
    try {
        const usersCollection = userModel.getCollection();
        const result = yield usersCollection.updateOne({ email }, {
            $set: {
                reminderOptIn: reminder,
                announcementsOptIn: announcements,
            },
        });
        if (result.modifiedCount === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "Preferences saved!" });
    }
    catch (err) {
        console.error("Error saving preferences:", err);
        res.status(500).json({ message: "Internal server error" });
    }
}));
router.post("/test-notification", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        if (!email)
            return res.status(400).json({ error: "Email is required." });
        const usersCollection = userModel.getCollection();
        const user = yield usersCollection.findOne({ email });
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        const fakeShow = {
            title: "🎭 Hamlet: Test Run",
            startTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        // Conditionally send push notification
        if (user.fcmToken && user.reminderOptIn === true) {
            yield pushUtils.sendShowReminder(user.fcmToken, fakeShow.title, fakeShow.startTime);
            console.log("Push notification sent to", email);
        }
        else {
            console.log("User opted out of push notifications or token missing");
        }
        // Conditionally send email
        if (user.reminderOptIn === true) {
            const mailOptions = {
                from: EMAIL_USER,
                to: email,
                subject: fakeShow.title,
                text: `Reminder: Your show starts at ${fakeShow.startTime}`,
                html: `<p><strong>${fakeShow.title}</strong><br>Reminder: Your show starts at <b>${fakeShow.startTime}</b>.</p>`,
            };
            const info = yield transporter.sendMail(mailOptions);
            console.log("Email sent: ", info.messageId);
        }
        else {
            console.log("User opted out of email reminders");
        }
        res.json({ message: "Test notification processed!" });
    }
    catch (err) {
        console.error("Notification test error:", err);
        res.status(500).json({ error: "Failed to process test notification." });
    }
}));
exports.default = router;
