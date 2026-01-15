import express from "express"
import dotenv from "dotenv"
import cors from "cors";
import { Server } from "socket.io"
import morgan from "morgan"
// routes
import authRoutes from "./routes/auth.routes"
import linkRoutes from "./routes/createLink.routes"
import notifRoutes from "./routes/notifications.routes"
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
// gridFs init
export const fileStorage = gridStorage(); 
// socketIo init
export const socketIo = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_DOMAIN,
        methods: ["GET", "POST"]
    }
})

socketIo.on("connection", (socket) => {
    socket.on("notify", (data) => {
        console.log(`socket data ${data}`);
    })
})

// redis init
export const redisClient = redisConnection().then(client => client)

app.use(cors({
    origin: process.env.CLIENT_DOMAIN,
    optionsSuccessStatus: 200
}))

// db connection
dbConnect()
app.use(express.json())
// logging
app.use(morgan(":method :url :status :response-time ms'"))

// ALL ROUTES
app.use("/api", authRoutes)
app.use("/api", linkRoutes)
app.use("/api", notifRoutes)

// custom error handler
app.use(globalErrorHandling)

httpServer.listen(PORT, () => console.log(`server is running on http://localhost:${PORT}`))