"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class InvalidInputError extends Error {
    constructor(message) {
        super(message);
        this.name = "InvalidInputError";
    }
}
exports.default = InvalidInputError;
