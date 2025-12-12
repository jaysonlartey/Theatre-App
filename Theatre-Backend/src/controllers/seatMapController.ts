import * as model from "../models/seatMapModelMongoDb";
import DatabaseError from "../models/DatabaseError";
import InvalidInputError from "../models/InvalidInputError";
import express, { Request, Response } from "express";
const router = express.Router();
const routeRoot = "/seatMap";
import logger from "../logger";

router.post("/", addSeat);
/**
 * Route that adds a new seat to the database
 * @param request Request object containing seatNum, price, and availability in the body
 * @param response Response object used to send back status and confirmation message
 * @returns 200 status if seat is added successfully, 400 if input is invalid, 500 if database error
 */
async function addSeat(request: Request, response: Response) {
  try {
    const result: model.SeatMap = await model.addSeat(
      request.body.seatNum,
      request.body.price,
      request.body.availability,
      request.body.seatMapId
    );
    response.status(200);
    response.send(result);
    logger.info("Seat successfully added!");
  } catch (error: unknown) {
    if (error instanceof InvalidInputError) {
      logger.error("Seat could not be added due to invalid input");
      response.status(400);
      response.send(`Syntax Error. Please check input provided`);
    } else if (error instanceof DatabaseError) {
      logger.error("Seat could not be added due to database error");
      response.status(500);
      response.send(`An internal server error occurred`);
    }
  }
}

router.get("/:seatMapId", getSeat);
/**
 * Route that retrieves a specific seat from the database
 * @param request Express request object containing seatNum as a URL parameter
 * @param response Express response object used to send back the seat number
 * @returns 200 status with seat number if found, 400 if input is invalid, 500 if database error
 */
async function getSeat(request: Request, response: Response) {
  try {
    const seatMapId = parseInt(request.params.seatMapId);
    const seatNum = parseInt(request.query.seat as string);

    if (isNaN(seatNum) || isNaN(seatMapId)) {
      throw new InvalidInputError("seatNum or seatMapId is invalid");
    }

    const result: model.SeatMap = await model.getSeat(seatNum, seatMapId);
    response.status(200);
    response.send(result);
    logger.info("Seat successfully retrieved!");
  } catch (error) {
    if (error instanceof InvalidInputError) {
      logger.error("Seat could not be retrieved due to invalid input");
      response.status(400);
      response.send(`Syntax Error. Please check input provided`);
    } else if (error instanceof DatabaseError) {
      logger.error("Seat could not be retrieved due to database error");
      response.status(500);
      response.send(`An internal server error occurred`);
    }
  }
}
router.get("/", getAllSeats);
/**
 * Route that retrieves all seats from the database
 * @param request Express request object (not used)
 * @param response Express response object used to send back all seats, displaying each seatNum, price, and availability
 * @returns 200 status with list of seats, 400 if input is invalid, 500 if database error
 */
async function getAllSeats(request: Request, response: Response) {
  try {
    const result: model.SeatMap[] = await model.getAllSeats();
    response.status(200);
    response.json(result);
    logger.info("Seats successfully retrieved!");
  } catch (error) {
    if (error instanceof InvalidInputError) {
      logger.error("Seats could not be retrieved due to invalid input");
      response.status(400);
      response.json(`Syntax Error. Please check input provided`);
    } else if (error instanceof DatabaseError) {
      logger.error("Seats could not be retrieved due to database error");
      response.status(500);
      response.json(`An internal server error occurred`);
    }
  }
}
router.put("/:seatMapId", updateSeat);
/**
 * Route that updates seat availability in the database
 * @param request Express request object containing seatNum as a URL parameter and availability in the body
 * @param response Express response object used to send back update confirmation
 * @returns 200 status if updated successfully, 400 for invalid input, 500 for database error
 */
async function updateSeat(request: Request, response: Response) {
  try {
    const seatMapId = parseInt(request.params.seatMapId);
    const seatNum = parseInt(request.query.seat as string);

    if (isNaN(seatNum) || isNaN(seatMapId)) {
      throw new InvalidInputError("Invalid seatNum or seatMapId");
    }
    let availability: boolean;
    if (
      request.body.availability === true ||
      request.body.availability === "true"
    ) {
      availability = true;
    } else if (
      request.body.availability === false ||
      request.body.availability === "false"
    ) {
      availability = false;
    } else {
      logger.error("Invalid availability value provided");
      response.status(400);
      response.send("Invalid availability value. Must be true or false.");
      return;
    }
    const price = request.body.price;
    const result: boolean = await model.updateSeat(
      seatNum,
      availability,
      price,
      seatMapId
    );
    if (result) {
      response.status(200);
      response.send(result);
      logger.info(`Seat ${seatNum} successfully updated!`);
    } else {
      logger.error(`Seat ${seatNum} could not be updated`);
      response.status(400);
      response.send(`Failed to update seat number: ${seatNum}\n`);
    }
  } catch (error) {
    if (error instanceof InvalidInputError) {
      logger.error("Seat could not be updated due to invalid input");
      response.status(400);
      response.send(`Syntax Error. Please check input provided`);
    } else if (error instanceof DatabaseError) {
      logger.error("Seat could not be updated due to database error");
      response.status(500);
      response.send(`An internal server error occurred`);
    } else if (error instanceof Error) {
      logger.error("Unexpected error while updating seat");
      response.status(300);
      response.send(error.message);
    }
  }
}

router.delete("/:seatMapId", deleteSeat);
/**
 * Route that deletes a seat from the database
 * @param request Express request object containing seatNum as a URL parameter
 * @param response Express response object used to confirm deletion
 * @returns 200 status if deletion is successful, 400 if seat doesn't exist or input is invalid, 500 if database error
 */
async function deleteSeat(request: Request, response: Response) {
  try {
    const seatMapId = parseInt(request.params.seatMapId);
    const seatNum = parseInt(request.query.seat as string);

    if (isNaN(seatNum) || isNaN(seatMapId)) {
      throw new InvalidInputError("Invalid seatNum or seatMapId");
    }
    const result: number = await model.deleteSeat(seatNum, seatMapId);
    if (result == 0) {
      logger.error(`Seat ${seatNum} could not be deleted`);
      response.status(400);
      response.send(`Failed to delete seat number: ${seatNum}\n`);
    } else {
      logger.info(`Seat ${seatNum} successfully deleted!`);
      response.status(200);
      response.json(result);
    }
  } catch (error) {
    if (error instanceof InvalidInputError) {
      logger.error("Seat could not be deleted due to invalid input");
      response.status(400);
      response.send(`Syntax Error. Please check input provided`);
    } else if (error instanceof DatabaseError) {
      logger.error("Seat could not be deleted due to database error");
      response.status(500);
      response.send(`An internal server error occurred`);
    }
  }
}
router.get("/map/list", getSeatMaps);
async function getSeatMaps(request: Request, response: Response) {
  try {
    const seats = await model.getAllSeats();
    const result = [...new Set(seats.map((seat) => seat.seatMapId))];
    response.status(200).json(result);
  } catch (err) {
    response.status(500).json({ error: "Failed to fetch seat map IDs" });
  }
}
export { router, routeRoot };
