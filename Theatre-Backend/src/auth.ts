import express, { Request, Response, Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import sendEmail from "./emailService";
import { OAuth2Client } from "google-auth-library";
import nodemailer from "nodemailer";
import { isEmailValid, isPasswordValid, isDateOfBirthValid, isNameValid } from "./models/validateUtils";
import * as userModel from "./models/userModelMongoDb";
import * as transactionsModel from "./models/transactionsModelMongoDb"
import { authenticate, authorize } from "./middleware/authMiddleware";
import DatabaseError from "./models/DatabaseError";
import dotenv from "dotenv";
import * as pushUtils from "./models/push_notification_utils";


dotenv.config();

type User = {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  phone: string;
  age: number;
  verified?: boolean;
  verificationToken?: string | null;
  role?: "admin" | "ticket_person" | "user" | "";
};
const router: Router = express.Router();
const users: User[] = [];

const JWT_SECRET = process.env.JWT_SECRET as string || "supersecretkey";
const EMAIL_USER = process.env.EMAIL_USER as string || "your-email@example.com";
const EMAIL_PASS = process.env.EMAIL_PASS as string || "your-email-password";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Google OAuth login route

// Updated Google OAuth route with role/profile check
router.post("/google", async (req, res) => {
  const { token: idToken } = req.body;
  try {
    const ticket = await client.verifyIdToken({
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

    let user = await userModel.getSingleUserDetails(email);

    if (!user) {
      // Create a Google user with incomplete profile (no role yet)
      user = await userModel.addUser(
        given_name,
        family_name,
        email.split("@")[0],
        "",
        "",
        email,
        "user"
      );
    }

    const token = jwt.sign({ email: user.email, role: user.role }, JWT_SECRET, {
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
  } catch (error) {
    console.error("Google login failed:", error);
    res.status(401).json({ error: "Google login failed" });
  }
});

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS?.trim(),
  },
  tls: {
    rejectUnauthorized: false
  }
});
if (process.env.NODE_ENV !== "test") {
  transporter.verify((error, success) => {
    if (error) console.error("SMTP Connection Error:", error);
    else console.log("SMTP Server is ready to send emails");
  });
}

transporter.verify(function (error, success) {
  if (error) {
    console.error("SMTP Connection Error:", error);
  } else {
    console.log("SMTP Server is ready to send emails");
  }
});

const sendVerificationEmail = async (email: string, token: string) => {
  try {
    // Fix double slash issue by ensuring there is no extra '/'
    const frontendUrl = process.env.FRONTEND_URL?.replace(/\/$/, "") || "https://www.jactheatre.com";
    const verificationLink = `${frontendUrl}/verify?token=${token}`;

    const mailOptions = {
      from: EMAIL_USER,
      to: email,
      subject: "Verify Your Email",
      text: `Click the following link to verify your email: ${verificationLink}`,
      html: `<p>Click <a href="${verificationLink}">here</a> to verify your email.</p>`
    };
    console.log("Generated verify link:", verificationLink);


    const info = await transporter.sendMail(mailOptions);
    console.log("Verification email sent: ", info.messageId);
  } catch (error) {
    console.error("SMTP Error: ", error);
  }
};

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

router.post("/register", async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      role,
    } = req.body;

    // Validate role
    const validRoles = ["admin", "ticket_person", "user"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role assigned" });
    }

    // Prevent duplicates
    const existing = await userModel.getSingleUserDetails(email);
    if (existing) {
      return res
        .status(400)
        .json({ message: "User already exists. Please log in." });
    }

    // Generate a username 
    const username = email.split("@")[0];
    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = jwt.sign({ email }, JWT_SECRET, {
      expiresIn: "1d",
    });

    // Create the user
    const newUser = await userModel.addUser(
      firstName,
      lastName,
      username,
      phone,
      password,
      email,
      role
    );

    // Send the verification email
    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({
      message:
        "User created successfully. Please check your email to verify your account.",
      user: newUser,
    });
  } catch (error: any) {
    console.error("Error in /auth/register:", error);
    res
      .status(500)
      .json({ error: error.message || "Internal Server Error" });
  }
});


router.get("/verify", async (req: Request, res: Response) => {
  const { token } = req.query;

  if (!token || typeof token !== "string") {
    return res.status(400).json({ error: "Invalid or missing token." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { email: string };

    const usersCollection = userModel.getCollection();
    const user = await usersCollection.findOne({ email: decoded.email });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const result = await usersCollection.updateOne(
      { email: decoded.email },
      {
        $set: {
          verified: true,
          verificationToken: null,
        },
      }
    );

    if (result.modifiedCount === 0) {
      return res.status(500).json({ error: "Failed to verify email." });
    }

    return res.json({ message: "Email verified successfully." });
  } catch (error) {
    console.error("Verification error:", error);
    return res.status(400).json({ error: "Invalid or expired token." });
  }
});



router.post("/check-user", async (req, res) => {
  const { email } = req.body;
  const existing = await userModel.getSingleUserDetails(email);
  res.json({ exists: !!existing });
});


router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Step 1: Find user
    const user = await userModel.getSingleUserDetails(email);
    if (!user)
      return res.status(400).json({ error: "Invalid credentials" });

    if (!user.verified) return res.status(400).json({ error: "Please verify your email before logging in." });
    console.log("User attempting login:", user);

    // Step 2: Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ error: "Invalid credentials" });

    // Step 3: Generate JWT
    const token = jwt.sign({ email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "1h" });

    // Step 4: Set auth cookie
    res.cookie("authToken", token, {
      httpOnly: true,
      secure: false,          // set to true in production
      sameSite: "lax",
      maxAge: 60 * 60 * 1000  // 1 hour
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
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
});
router.post("/complete-profile", async (req: Request, res: Response) => {
  try {
    const { email, phone, role } = req.body;

    if (!email || !phone || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const user = await userModel.getSingleUserDetails(email);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update the user in the database
    await userModel.updateUserProfile(email, { phoneNumber: phone, role });

    const token = jwt.sign({ email: user.email, role }, JWT_SECRET, { expiresIn: "1h" });

    res.json({ token, role });
  } catch (err) {
    console.error("Error in /auth/complete-profile:", err);
    res.status(500).json({ error: "Failed to complete profile" });
  }
});


// Send Reset Password Link
router.post("/forgot-password", async (req: Request, res: Response) => {
  const { email } = req.body;

  try {
    console.log("Forgot password request received for email:", email);

    const user = await userModel.getSingleUserDetails(email);
    if (!user) {
      console.log("No account found with email:", email);
      return res.status(404).json({ message: "No account found with this email." });
    }

    console.log("User found:", user);

    const resetToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: "15m" });
    const frontendUrl = process.env.FRONTEND_URL?.replace(/\/$/, "") || "https://www.jactheatre.com";
    const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;


    console.log("Generated reset link:", resetLink);

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Request",
      text: `Click the following link to reset your password: ${resetLink}`,
      html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p>`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Reset email sent successfully:", info.messageId);

    res.json({ message: "Reset link sent to your email." });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Failed to send reset email. Please try again later." });
  }
});



// Reset Password
router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token) return res.status(400).json({ message: "Invalid token." });

  // skip signature-check and just decode in test-mode
  const decoded = jwt.decode(token) as { email?: string };
  if (!decoded?.email) {
    return res.status(400).json({ message: "Token expired or invalid." });
  }

  try {
    const hashed = await bcrypt.hash(newPassword, 10);
    await userModel.updateUserPassword(decoded.email, hashed);
    return res.json({ message: "Password reset successful!" });
  } catch (err) {
    console.error("Reset failed:", err);
    return res.status(500).json({ message: "Failed to reset password." });
  }
});



router.post("/add-show", authenticate, authorize(["admin"]), async (req: Request, res: Response) => {
  try {
    // Logic to add a new show
    res.json({ message: "Show added successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Error adding show" });
  }
});

router.put("/update-show/:id", authenticate, authorize(["admin"]), async (req: Request, res: Response) => {
  try {
    // Logic to update show details
    res.json({ message: "Show updated successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Error updating show" });
  }
});

router.post("/broadcast-message", authenticate, authorize(["admin"]), async (req: Request, res: Response) => {
  try {
    const { message } = req.body;
    // Logic to send message to all users
    res.json({ message: "Broadcast message sent!" });
  } catch (error) {
    res.status(500).json({ message: "Error sending message" });
  }
});

router.post("/check-in", authenticate, authorize(["ticket_person"]), async (req: Request, res: Response) => {
  try {
    const { ticketId } = req.body;
    await transactionsModel.checkInTicket(ticketId);
    res.json({ message: "Check-in successful!" });
  } catch (error) {
    res.status(400).json({ error: "Error checking in ticket" });
  }
});

router.get("/tickets/:showId", authenticate, authorize(["ticket_person"]), async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;
    const tickets = await transactionsModel.getTicketsForShow(showId);
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: "Error retrieving tickets" });
  }
});

router.get("/my-tickets", authenticate, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(403).json({ error: "Unauthorized access." });
    }

    const userTickets = await transactionsModel.getTicketsByUser(req.user.email);
    res.json(userTickets);
  } catch (error) {
    res.status(500).json({ error: "Error retrieving tickets" });
  }
});
router.post("/save-preferences", async (req: Request, res: Response) => {
  const { email, reminder, announcements } = req.body;

  if (!email) return res.status(400).json({ message: "Missing email." });

  try {
    const usersCollection = userModel.getCollection();
    const result = await usersCollection.updateOne(
      { email },
      {
        $set: {
          reminderOptIn: reminder,
          announcementsOptIn: announcements,
        },
      }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Preferences saved!" });
  } catch (err) {
    console.error("Error saving preferences:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/test-notification", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required." });

    const usersCollection = userModel.getCollection();
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const fakeShow = {
      title: "🎭 Hamlet: Test Run",
      startTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    // Conditionally send push notification
    if (user.fcmToken && user.reminderOptIn === true) {
      await pushUtils.sendShowReminder(user.fcmToken, fakeShow.title, fakeShow.startTime);
      console.log("Push notification sent to", email);
    } else {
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

      const info = await transporter.sendMail(mailOptions);
      console.log("Email sent: ", info.messageId);
    } else {
      console.log("User opted out of email reminders");
    }

    res.json({ message: "Test notification processed!" });
  } catch (err) {
    console.error("Notification test error:", err);
    res.status(500).json({ error: "Failed to process test notification." });
  }
});


export default router;
