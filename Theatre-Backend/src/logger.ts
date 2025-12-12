// import pino from "pino";
// import dotenv from "dotenv";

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
import fs from "node:fs";
import pino from "pino";
import dotenv from "dotenv";

dotenv.config();

// Ensure logs directory exists
const logDir = "logs";
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logLevel = process.env.LOG_LEVEL || "warn";

// Configure streams: console and file
const streams = [
  { level: "trace", stream: process.stdout },
  { level: "trace", stream: pino.destination(`${logDir}/server.log`) },
];

// Create Pino logger with pretty transport
const logger = pino(
  {
    level: logLevel,
    transport: {
      target: "pino-pretty",
    },
    timestamp: () => `,"time":"${new Date().toISOString()}"`,
  },
  pino.multistream(streams)
);

export default logger;
