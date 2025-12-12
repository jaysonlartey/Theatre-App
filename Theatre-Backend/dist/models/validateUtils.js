"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isPhoneNumberValid = exports.isValid = exports.isEmailValid = exports.isDateOfBirthValid = exports.isPasswordValid = exports.isNameValid = exports.validateShow = void 0;
const validator_1 = __importDefault(require("validator"));
const InvalidInputError_1 = __importDefault(require("./InvalidInputError"));
/**
 * Checks to see if the phone number is valid through specific criteria.
 * A valid phone number must contain exactly 10 digits and may include
 * optional formatting characters such as spaces, dashes, or parentheses.
 * Country codes (e.g., +1) are not accepted in this format.
 * @param phone : the phone number to check
 * @returns True if the phone number is valid.
 * @throws InvalidInputError if the phone number is invalid.
 */
function isPhoneNumberValid(phone) {
    const phoneRegex = /^\+?[1-9]\d{1,14}$/; // E.164 format
    if (!phoneRegex.test(phone)) {
        throw new InvalidInputError_1.default("Invalid phone number format.");
    }
}
exports.isPhoneNumberValid = isPhoneNumberValid;
/**
 * Validates the show name to ensure it's a non-empty string.
 * @param name - Name of the show.
 * @returns True if valid.
 */
function validateShowName(name) {
    try {
        if (typeof name !== "string" || name.trim().length === 0) {
            throw new InvalidInputError_1.default("Show name must be a non-empty string.");
        }
        // Allow all characters, no further validation
        return true;
    }
    catch (error) {
        throw error;
    }
}
/**
 * Validates the description of the show.
 * @param description - A brief explanation of the show.
 * @returns True if the description is valid.
 */
function validateDescription(description) {
    try {
        if (typeof description !== "string" || description.trim().length === 0) {
            throw new InvalidInputError_1.default("Description must be a non-empty string.");
        }
        return true;
    }
    catch (error) {
        throw error;
    }
}
/**
 * Validates the start date of the show.
 * @param startDate - The start date.
 * @returns True if the date is valid and not in the past.
 */
// function validateStartDate(startDate: Date): boolean {
//   try {
//     if (
//       !(startDate instanceof Date) ||
//       isNaN(startDate.getTime()) || //getTime converts to milliseconds from jan 1 1970 bc its the simplest way to represent time, obv NaN just checks if it was invalid date that was passed (not a number), did my research about date validation
//       startDate < new Date() //Ensures the date is not in the past
//     ) {
//       throw new InvalidInputError(
//         "Start date must be a valid date and cannot be in the past."
//       );
//     }
//     return true;
//   } catch (error) {
//     throw error;
//   }
// }
function validateStartDate(startDate) {
    try {
        console.log("Before Parsing:", startDate, "Type:", typeof startDate);
        // Convert from string to Date if needed
        if (typeof startDate === "string") {
            startDate = new Date(startDate);
        }
        console.log("After Parsing:", startDate, "Type:", typeof startDate);
        // Ensure it's a valid Date object
        if (!(startDate instanceof Date) || isNaN(startDate.getTime())) {
            throw new InvalidInputError_1.default("Start date must be a valid date.");
        }
        // Compare with today's date (ignore time)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (startDate < today) {
            throw new InvalidInputError_1.default("Start date cannot be in the past.");
        }
        return true;
    }
    catch (error) {
        console.error("Error in validateStartDate:", error);
        throw error;
    }
}
/**
 * Validates the end date of the show ensuring it's after the start date.
 * @param startDate - Start date.
 * @param endDate - End date.
 * @returns True if valid.
 */
function validateEndDate(startDate, endDate) {
    try {
        if (!(endDate instanceof Date) ||
            isNaN(endDate.getTime()) ||
            endDate <= startDate // End date should be after start date
        ) {
            throw new InvalidInputError_1.default("End date must be a valid date and after the start date.");
        }
        return true;
    }
    catch (error) {
        throw error;
    }
}
/**
 * Validates the cast array to ensure it contains valid strings.
 * @param cast - An array of cast members' names.
 * @returns True if valid.
 */
function validateCast(cast) {
    try {
        //Check if cast is array
        if (!Array.isArray(cast) || cast.length === 0) {
            throw new InvalidInputError_1.default("Cast must be a non-empty array.");
        }
        //loop through each cast member and validate
        for (let i = 0; i < cast.length; i++) {
            const member = cast[i];
            if (typeof member !== "string" || member.trim().length === 0)
                throw new InvalidInputError_1.default(`Cast member at position ${i + 1} must be a non-empty string.`);
        }
        return true;
    }
    catch (error) {
        throw error; //pass it up
    }
}
/**
 * Validates the director's name.
 * @param name - Name of the director.
 * @returns True if valid.
 */
function validateDirectorName(name) {
    try {
        if (typeof name !== "string" || name.trim().length === 0) {
            throw new InvalidInputError_1.default("Director name must be a non-empty string.");
        }
        return true;
    }
    catch (error) {
        throw error;
    }
}
/**
 * Validates the location of the show.
 * @param location - Venue name or address.
 * @returns True if valid.
 */
function validateLocation(location) {
    try {
        if (typeof location !== "string" || location.trim().length === 0) {
            throw new InvalidInputError_1.default("Location must be a non-empty string.");
        }
        return true;
    }
    catch (error) {
        throw error;
    }
}
/**
 * Validates the isHidden property.
 * @param isHidden - Boolean flag for show visibility.
 * @returns True if valid.
 */
function validateIsHidden(isHidden) {
    try {
        if (typeof isHidden !== "boolean") {
            throw new InvalidInputError_1.default("isHidden must be a boolean value.");
        }
        return true;
    }
    catch (error) {
        throw error;
    }
}
/**
 * Validates the media array to ensure each entry is a valid URL string.
 * @param media - Array of media URLs.
 * @returns True if valid.
 */
function validateMedia(media) {
    try {
        //Check if media is an array
        if (!Array.isArray(media) || media.length === 0) {
            throw new InvalidInputError_1.default("Media must be a non-empty array.");
        }
        //loop through each media item and validate
        for (let i = 0; i < media.length; i++) {
            const link = media[i];
            if (typeof link !== "string" || link.trim().length === 0) {
                throw new InvalidInputError_1.default(`Media item at position ${i + 1} must be a non-empty string.`);
            }
        }
        return true; //if passed
    }
    catch (error) {
        throw error;
    }
}
/**
 * Validates all fields of a show object.
 * @param show - Show object containing all necessary fields.
 * @returns True if all fields are valid.
 */
function validateShow(show) {
    try {
        return (validateShowName(show.showName) &&
            validateDescription(show.description) &&
            validateStartDate(show.startDate) &&
            validateEndDate(show.startDate, show.endDate) &&
            validateCast(show.cast) &&
            validateDirectorName(show.directorName) &&
            validateLocation(show.location) &&
            validateIsHidden(show.isHidden) &&
            validateMedia(show.media));
    }
    catch (error) {
        if (error instanceof Error) {
            throw new Error(`Unexpected error: ${error.message}`);
        }
        else {
            throw new Error("An unknown error occurred.");
        }
    }
}
exports.validateShow = validateShow;
/**
 * Check to see if the given name of the user is non-empty and comprised only of letters
 * @param name - Name of the user.
 * @returns True if the name is valid.
 */
function isNameValid(name) {
    if (!name || !validator_1.default.isAlpha(name, "en-US", { ignore: " -'" })) {
        throw new InvalidInputError_1.default(`Error: Invalid Name ${name}, do not enter numbers or invalid characters...`);
    }
    return true;
}
exports.isNameValid = isNameValid;
/**
 * Checks to see if the password is valid through specific criteria.
 * @param password : the password to check
 * @returns True if the password is valid.
 */
function isPasswordValid(password) {
    // Requirements for the passwords
    const MIN_PASS_LENGTH = 8;
    const MIN_SPECIAL_CHAR = 1;
    const MIN_UPPERCASE = 1;
    const MIN_NUMBER = 1;
    // const SPECIAL_CHAR: string = '!@#$%^&*(),.?":{}|<>';
    // Check if the password is not empty and has the required criteria:
    if (!password || password.length < MIN_PASS_LENGTH)
        throw new InvalidInputError_1.default(`Error: Invalid Password.. The password must be at least 8 characters long..`);
    if (!/[A-Z]/.test(password))
        throw new InvalidInputError_1.default(`Error: Invalid Password.. The password must contain at least ${MIN_UPPERCASE} uppercase letter..`);
    if (!/\d/.test(password))
        throw new InvalidInputError_1.default(`Error: Invalid Password.. The password must contain at least ${MIN_NUMBER} number..`);
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password))
        throw new InvalidInputError_1.default(`Error: Invalid Password.. The password must contain at least ${MIN_SPECIAL_CHAR} special character..`);
    if (/\s/.test(password))
        throw new InvalidInputError_1.default("Error: Invalid Password.. The password must not contain any whitespace characters...");
    return true;
}
exports.isPasswordValid = isPasswordValid;
/**
 * Checks to see if the dateOfBirth is valid through specific criteria (if the user is above the minimum age).
 * @param dateOfBirth : of the user
 * @returns True if the dateOfBirth is valid.
 */
function isDateOfBirthValid(dateOfBirth) {
    // Minimum age to create an account
    const MIN_AGE = 13;
    const currentDate = new Date();
    // Calculate the difference in years between the current date and the date of birth (user's age)
    let age = currentDate.getFullYear() - dateOfBirth.getFullYear();
    let month = currentDate.getMonth() - dateOfBirth.getMonth();
    // If the current month is earlier than the birth month, then we subtract one from the age
    if (month < 0 ||
        (month === 0 && currentDate.getDate() < dateOfBirth.getDate())) {
        age--;
    }
    // Checks if the age is less than the minimum allowed age
    if (age < MIN_AGE)
        throw new InvalidInputError_1.default(`Error: You must be at least ${MIN_AGE} years old to create an account..`);
    return true;
}
exports.isDateOfBirthValid = isDateOfBirthValid;
/**
 * checks if the email address given is valid
 * @param email
 * @returns true if the email is valid else throws an error
 */
function isEmailValid(email) {
    if (!email || !validator_1.default.isEmail(email)) {
        throw new InvalidInputError_1.default("Error: Invalid email address. Please enter a valid email..");
    }
    return true;
}
exports.isEmailValid = isEmailValid;
function isValid(id, amount, available, seatMapId) {
    if (id < 1 || !id)
        throw new InvalidInputError_1.default("Id was not entered or is lower than 1");
    if (seatMapId !== undefined && (seatMapId < 1 || !seatMapId))
        throw new InvalidInputError_1.default("Id was not entered or is lower than 1");
    if (amount !== undefined && (amount < 0 || !amount))
        throw new InvalidInputError_1.default("Amount was not entered or is lower than 1");
    if (available !== undefined && typeof available !== "boolean")
        throw new InvalidInputError_1.default("Availability entered is not valid");
    return true;
}
exports.isValid = isValid;
