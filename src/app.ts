import express from "express"
import dotenv from "dotenv"
import cors from "cors";

// routes
import authRoutes from "./routes/auth.routes"
// db
import { dbConnect } from "./dbConnect"

dotenv.config()
const app = express()
const PORT = 4000;

app.use(cors())
// need a json parser here
app.use(express.json())

// db connection
// dbConnect()

// connect to postgres
// ALL ROUTES
app.use("/api", authRoutes)

app.listen(PORT, () => console.log(`server listening on port ${PORT}`))