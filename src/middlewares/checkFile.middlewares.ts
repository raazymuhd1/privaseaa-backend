import { NextFunction, Request, Response } from "express";
import { Users } from "../models/users.model";
import { StatusCodes } from "http-status-codes";
import { Req } from "../types";

export const checkingFile = async(req: Request, res: Response, next: NextFunction) => {
    const file = req?.file ? req?.file : undefined;
    const fileSize = file?.size ? file?.size : null; 
    const maxSize = 2000000;

    if(fileSize as number > maxSize) {
         res.status(StatusCodes.FORBIDDEN).json({msg: "file size too is large"})
         return;
    }

    next();
}