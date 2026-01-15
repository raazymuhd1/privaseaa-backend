import { Request, Response } from "express";
import { socketIo } from "../app";
import { StatusCodes } from "http-status-codes";

/**
 * @dev payment notifications - real-time notifications
 * @param req - request
 * @param res - response
 */
const notifyPayment = async(req: Request, res: Response) => {
     const { txHash } = req.body;

     socketIo.on("connection", () => {
        console.log(`connected`);
        socketIo.on("notify", (data) => {
            if(data) {
                res.status(StatusCodes.OK).json({ data, msg: "notify payment", txHash })
                return
            } else {
                res.status(StatusCodes.NO_CONTENT).json({ data: null, msg: "no payment data", txHash: null })
                return;
            }
        })
     })
}

export {
    notifyPayment
}