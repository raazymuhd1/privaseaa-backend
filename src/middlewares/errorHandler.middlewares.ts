import { ErrorRequestHandler, Request, NextFunction, Response } from "express"
import { StatusCodes } from "http-status-codes"

const globalErrorHandling = (err: ErrorRequestHandler, req: Request, res: Response, next: NextFunction) => {
    if(res.headersSent) {
        console.log("headers has been sent")
        return next(err)
    }

    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg: `something went wrong ${err}`})
}

export { globalErrorHandling }