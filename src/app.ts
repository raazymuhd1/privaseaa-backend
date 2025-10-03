import express from "express"
import dotenv from "dotenv"
import cors from "cors";
import { Server } from "socket.io"
import morgan from "morgan"
// routes
import authRoutes from "./routes/auth.routes"
import linkRoutes from "./routes/createLink.routes"
// db
import { dbConnect } from "./dbConnect"
import { createServer } from "http";
// middlewares
import { globalErrorHandling } from "./middlewares/errorHandler.middlewares";
import { redisConnection } from "./setup";
import { gridStorage } from "./middlewares/filehandling.middlewares";

dotenv.config()

const app = express()
const PORT = process.env.PORT;
const httpServer = createServer(app);

export const fileStorage = gridStorage(); 
export const io = new Server(httpServer)
export const redisClient = redisConnection().then(client => client)

app.use(cors({
    origin: `http://localhost:5173`,
    optionsSuccessStatus: 200
}))
// need a json parser here
dbConnect()
app.use(express.json())
// logging
app.use(morgan(":method :url :status :response-time ms'"))
// db connection
// ALL ROUTES
app.use("/api", authRoutes)
app.use("/api", linkRoutes)
// custom error handler
app.use(globalErrorHandling)

httpServer.listen(PORT, () => console.log(`server is running on http://localhost:${PORT}`))