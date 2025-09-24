import express, { ErrorRequestHandler, NextFunction, Response, Request } from "express"
import dotenv from "dotenv"
import cors from "cors";
// routes
import authRoutes from "./routes/auth.routes"
// db
import { dbConnect } from "./dbConnect"
import { StatusCodes } from "http-status-codes";

dotenv.config()
const app = express()
const PORT = process.env.PORT;

app.use(cors())
// need a json parser here
app.use(express.json())

// db connection
dbConnect()

// connect to postgres
// ALL ROUTES
app.use("/api", authRoutes)

// custom error handler
app.use((err: ErrorRequestHandler, req: Request, res: Response, next: NextFunction) => {
    if(res.headersSent) {
        return next(err)
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg: `something went wrong ${err}`})
})

app.listen(PORT, () => console.log(`server listening on port ${PORT}`))