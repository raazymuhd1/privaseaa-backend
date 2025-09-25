import { NextFunction, Request, RequestHandler, Response } from "express";
import { Users } from "../models/users.model";
import { StatusCodes } from "http-status-codes";
import { Req } from "../types";

const PRIVASEA_FILES = "PRIVASEA_FILES"

const checkingFile = async(req: Request, res: Response, next: NextFunction) => {
    const file = req?.file ? req?.file : undefined;
    const fileSize = file?.size ? file?.size : null; 
    const maxSize = 2000000;

    if(fileSize as number > maxSize) {
         res.status(StatusCodes.FORBIDDEN).json({msg: "file size too is large"})
         return;
    }

    next();
}

const handleFileStorage = (req: Req, file: any) => {
    const userId = req?.userId;
    console.log(`user id ${userId}`)

    return {
        filename: `${userId}-${file.originalName}`,
        bucketName: PRIVASEA_FILES 
    } 
}

export { checkingFile, handleFileStorage }