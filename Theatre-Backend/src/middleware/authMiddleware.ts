import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET as string || "supersecretkey";

// Extend Express Request to include `user`
declare global {
    namespace Express {
        interface Request {
            user?: { email: string; role: "admin" | "ticket_person" | "user" };
        }
    }
}

// Middleware to authenticate user
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const token = req.header("Authorization")?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ error: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { email: string; role: "admin" | "ticket_person" | "user" };
        req.user = decoded; // Attach user info to request
        next();
    } catch (error) {
        return res.status(400).json({ error: "Invalid token." });
    }
};

// Middleware to authorize access based on role
export const authorize = (roles: ("admin" | "ticket_person" | "user")[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Access Denied. Insufficient permissions." });
        }
        next();
    };
};
