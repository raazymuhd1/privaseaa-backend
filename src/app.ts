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
import { Types } from "mongoose";
import { Req } from "./types";

dotenv.config()

const app = express()
const PORT = process.env.PORT;
const httpServer = createServer(app);

export const io = new Server(httpServer)
// file storage
export const fileStorage = new GridFsStorage(
    { 
        url: process.env.DATABASE_URL as string,
        file: (req, file) => {
            const userId = req?.userId as Types.ObjectId;

            console.log(`user Id ${userId}`) 
            return {
                filename: `${userId}-${file.originalName}`,
                bucketName: "privasea-uploads" 
            }
        } 
    })

app.use(cors())
// need a json parser here
app.use(express.json())
// logging
app.use(morgan(":method :url :status :response-time ms'"))

// db connection
dbConnect()

// connect to postgres
// ALL ROUTES
app.use("/api", authRoutes)
app.use("/api", linkRoutes)

// custom error handler
app.use((err: ErrorRequestHandler, req: Request, res: Response, next: NextFunction) => {
    if(res.headersSent) {
        console.log("headers has been sent")
        return next(err)
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg: `something went wrong ${err}`})
})

app.listen(PORT, () => console.log(`server listening on port ${PORT}`))