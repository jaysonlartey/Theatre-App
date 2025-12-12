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
 * Handles the root GET request.
 *
 * @param request - The incoming request object.
 * @param response - The response object used to send back a welcome message.
 *
 * This function sends a 200 status response with a simple welcome message.
 */
router.get("/", showHome);
function showHome(request, response) {
    response.status(200);
    response.send("Welcome to our cool website.");
}
