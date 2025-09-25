import express, { ErrorRequestHandler, NextFunction, Response, Request } from "express"
import dotenv from "dotenv"
import cors from "cors";
import { GridFsStorage } from "multer-gridfs-storage";
import { Server } from "socket.io"
import morgan from "morgan"
// routes
import authRoutes from "./routes/auth.routes"
import linkRoutes from "./routes/createLink.routes"
// db
import { dbConnect } from "./dbConnect"
import { StatusCodes } from "http-status-codes";
import { createServer } from "http";
// middlewares
import { globalErrorHandling } from "./middlewares/errorHandler.middlewares";
import { handleFileStorage } from "./middlewares/filehandling.middlewares";

dotenv.config()

const app = express()
const PORT = process.env.PORT;
const httpServer = createServer(app);

export const io = new Server(httpServer)
// file storage
export const fileStorage = new GridFsStorage(
    { 
        url: process.env.DATABASE_URL as string,
        file: handleFileStorage
    })

app.use(cors())
// need a json parser here
app.use(express.json())
// logging
app.use(morgan(":method :url :status :response-time ms'"))
// db connection
dbConnect()
// ALL ROUTES
app.use("/api", authRoutes)
app.use("/api", linkRoutes)

// custom error handler
app.use(globalErrorHandling)

httpServer.listen(PORT)