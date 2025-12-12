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
exports.routeRoot = exports.router = void 0;
const model = __importStar(require("../models/seatMapModelMongoDb"));
const DatabaseError_1 = __importDefault(require("../models/DatabaseError"));
const InvalidInputError_1 = __importDefault(require("../models/InvalidInputError"));
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
exports.router = router;
const routeRoot = "/seatMap";
exports.routeRoot = routeRoot;
const logger_1 = __importDefault(require("../logger"));
router.post("/", addSeat);
/**
 * Route that adds a new seat to the database
 * @param request Request object containing seatNum, price, and availability in the body
 * @param response Response object used to send back status and confirmation message
 * @returns 200 status if seat is added successfully, 400 if input is invalid, 500 if database error
 */
function addSeat(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield model.addSeat(request.body.seatNum, request.body.price, request.body.availability, request.body.seatMapId);
            response.status(200);
            response.send(result);
            logger_1.default.info("Seat successfully added!");
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger_1.default.error("Seat could not be added due to invalid input");
                response.status(400);
                response.send(`Syntax Error. Please check input provided`);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_1.default.error("Seat could not be added due to database error");
                response.status(500);
                response.send(`An internal server error occurred`);
            }
        }
    });
}
router.get("/:seatMapId", getSeat);
/**
 * Route that retrieves a specific seat from the database
 * @param request Express request object containing seatNum as a URL parameter
 * @param response Express response object used to send back the seat number
 * @returns 200 status with seat number if found, 400 if input is invalid, 500 if database error
 */
function getSeat(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const seatMapId = parseInt(request.params.seatMapId);
            const seatNum = parseInt(request.query.seat);
            if (isNaN(seatNum) || isNaN(seatMapId)) {
                throw new InvalidInputError_1.default("seatNum or seatMapId is invalid");
            }
            const result = yield model.getSeat(seatNum, seatMapId);
            response.status(200);
            response.send(result);
            logger_1.default.info("Seat successfully retrieved!");
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger_1.default.error("Seat could not be retrieved due to invalid input");
                response.status(400);
                response.send(`Syntax Error. Please check input provided`);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_1.default.error("Seat could not be retrieved due to database error");
                response.status(500);
                response.send(`An internal server error occurred`);
            }
        }
    });
}
router.get("/", getAllSeats);
/**
 * Route that retrieves all seats from the database
 * @param request Express request object (not used)
 * @param response Express response object used to send back all seats, displaying each seatNum, price, and availability
 * @returns 200 status with list of seats, 400 if input is invalid, 500 if database error
 */
function getAllSeats(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield model.getAllSeats();
            response.status(200);
            response.json(result);
            logger_1.default.info("Seats successfully retrieved!");
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger_1.default.error("Seats could not be retrieved due to invalid input");
                response.status(400);
                response.json(`Syntax Error. Please check input provided`);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_1.default.error("Seats could not be retrieved due to database error");
                response.status(500);
                response.json(`An internal server error occurred`);
            }
        }
    });
}
router.put("/:seatMapId", updateSeat);
/**
 * Route that updates seat availability in the database
 * @param request Express request object containing seatNum as a URL parameter and availability in the body
 * @param response Express response object used to send back update confirmation
 * @returns 200 status if updated successfully, 400 for invalid input, 500 for database error
 */
function updateSeat(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const seatMapId = parseInt(request.params.seatMapId);
            const seatNum = parseInt(request.query.seat);
            if (isNaN(seatNum) || isNaN(seatMapId)) {
                throw new InvalidInputError_1.default("Invalid seatNum or seatMapId");
            }
            let availability;
            if (request.body.availability === true ||
                request.body.availability === "true") {
                availability = true;
            }
            else if (request.body.availability === false ||
                request.body.availability === "false") {
                availability = false;
            }
            else {
                logger_1.default.error("Invalid availability value provided");
                response.status(400);
                response.send("Invalid availability value. Must be true or false.");
                return;
            }
            const price = request.body.price;
            const result = yield model.updateSeat(seatNum, availability, price, seatMapId);
            if (result) {
                response.status(200);
                response.send(result);
                logger_1.default.info(`Seat ${seatNum} successfully updated!`);
            }
            else {
                logger_1.default.error(`Seat ${seatNum} could not be updated`);
                response.status(400);
                response.send(`Failed to update seat number: ${seatNum}\n`);
            }
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger_1.default.error("Seat could not be updated due to invalid input");
                response.status(400);
                response.send(`Syntax Error. Please check input provided`);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_1.default.error("Seat could not be updated due to database error");
                response.status(500);
                response.send(`An internal server error occurred`);
            }
            else if (error instanceof Error) {
                logger_1.default.error("Unexpected error while updating seat");
                response.status(300);
                response.send(error.message);
            }
        }
    });
}
router.delete("/:seatMapId", deleteSeat);
/**
 * Route that deletes a seat from the database
 * @param request Express request object containing seatNum as a URL parameter
 * @param response Express response object used to confirm deletion
 * @returns 200 status if deletion is successful, 400 if seat doesn't exist or input is invalid, 500 if database error
 */
function deleteSeat(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const seatMapId = parseInt(request.params.seatMapId);
            const seatNum = parseInt(request.query.seat);
            if (isNaN(seatNum) || isNaN(seatMapId)) {
                throw new InvalidInputError_1.default("Invalid seatNum or seatMapId");
            }
            const result = yield model.deleteSeat(seatNum, seatMapId);
            if (result == 0) {
                logger_1.default.error(`Seat ${seatNum} could not be deleted`);
                response.status(400);
                response.send(`Failed to delete seat number: ${seatNum}\n`);
            }
            else {
                logger_1.default.info(`Seat ${seatNum} successfully deleted!`);
                response.status(200);
                response.json(result);
            }
        }
        catch (error) {
            if (error instanceof InvalidInputError_1.default) {
                logger_1.default.error("Seat could not be deleted due to invalid input");
                response.status(400);
                response.send(`Syntax Error. Please check input provided`);
            }
            else if (error instanceof DatabaseError_1.default) {
                logger_1.default.error("Seat could not be deleted due to database error");
                response.status(500);
                response.send(`An internal server error occurred`);
            }
        }
    });
}
router.get("/map/list", getSeatMaps);
function getSeatMaps(request, response) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const seats = yield model.getAllSeats();
            const result = [...new Set(seats.map((seat) => seat.seatMapId))];
            response.status(200).json(result);
        }
        catch (err) {
            response.status(500).json({ error: "Failed to fetch seat map IDs" });
        }
    });
}
