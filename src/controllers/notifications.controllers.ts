import { Request, Response } from "express";
import { socketIo } from "../app";
import { StatusCodes } from "http-status-codes";

const notifyPayment = async(req: Request, res: Response) => {
     const { txHash } = req.body;

     socketIo.on("connect", () => {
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