"use strict";
// import pino from "pino";
// import dotenv from "dotenv";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// dotenv.config();
// const logLevel = process.env.LOG_LEVEL || "warn"; 
// const streams = [
//   {
//     level: "trace", // Log all levels to the console
//     stream: process.stdout,
//   },
//   {
//     level: "trace", // Log all levels to a file
//     stream: pino.destination("logs/server.log"),
//   },
// ];
// const logger = pino(
//   {
//     level: logLevel, // Minimum level to log
//     transport: {
//         target: "pino-pretty", // Avoids using sonic-boom directly
//       },
//     timestamp: () => `,"time":"${new Date().toISOString()}"`,
//   },
//   pino.multistream(streams)
// );
// export default logger;
const node_fs_1 = __importDefault(require("node:fs"));
const pino_1 = __importDefault(require("pino"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Ensure logs directory exists
const logDir = "logs";
if (!node_fs_1.default.existsSync(logDir)) {
    node_fs_1.default.mkdirSync(logDir, { recursive: true });
}
const logLevel = process.env.LOG_LEVEL || "warn";
// Configure streams: console and file
const streams = [
    { level: "trace", stream: process.stdout },
    { level: "trace", stream: pino_1.default.destination(`${logDir}/server.log`) },
];
// Create Pino logger with pretty transport
const logger = (0, pino_1.default)({
    level: logLevel,
    transport: {
        target: "pino-pretty",
    },
    timestamp: () => `,"time":"${new Date().toISOString()}"`,
}, pino_1.default.multistream(streams));
exports.default = logger;
