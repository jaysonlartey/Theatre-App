import express, { Request, Response } from "express";

// Create an Express router instance
const router = express.Router();

// Define the root route for this router
const routeRoot = "/";

/**
 * Handles all unmatched routes.
 *
 * @param request - The incoming request object.
 * @param response - The response object used to send back a 404 error message.
 *
 * This function ensures that any request to an undefined route will receive
 * a 404 status response with an appropriate error message.
 *
 * Note: This route should always be added last to catch all unmatched routes.
 */
router.all("*", handleError); // Make sure this route is added to the app last!
function handleError(request: Request, response: Response): void {
  response.status(404);
  response.send("Invalid URL entered.  Please try again.");
}

export { router, routeRoot };
