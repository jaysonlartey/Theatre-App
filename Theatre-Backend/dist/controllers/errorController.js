"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.routeRoot = exports.router = void 0;
const express_1 = __importDefault(require("express"));
// Create an Express router instance
const router = express_1.default.Router();
exports.router = router;
// Define the root route for this router
const routeRoot = "/";
exports.routeRoot = routeRoot;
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
function handleError(request, response) {
    response.status(404);
    response.send("Invalid URL entered.  Please try again.");
}
