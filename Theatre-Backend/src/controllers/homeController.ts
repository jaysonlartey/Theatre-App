import express, { Request, Response } from "express";

// Create an Express router instance
const router = express.Router();

// Define the root route for this router
const routeRoot = "/";


/**
 * Handles the root GET request.
 * 
 * @param request - The incoming request object.
 * @param response - The response object used to send back a welcome message.
 * 
 * This function sends a 200 status response with a simple welcome message.
 */
router.get("/", showHome);
function showHome(request: Request, response: Response): void {
  response.status(200);
  response.send("Welcome to our cool website.");
}

export { router, routeRoot };
