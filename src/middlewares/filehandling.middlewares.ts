import { NextFunction, Request, RequestHandler, Response } from "express";
import { GridFsStorage } from "multer-gridfs-storage";
import { StatusCodes } from "http-status-codes";

// bucket's name
const PRIVASEA_FILES = "PRIVASEA_FILES"

// file storage
const gridStorage = () => {
    return new GridFsStorage(
    { 
        url: process.env.DATABASE_URL as string,
        file: (req, file) => {
            const { username } = req.params;

            console.log(`username ${username}`)
            return {
                filename: `${username}-${file?.originalname}`,
                bucketName: PRIVASEA_FILES
            }
        }
    })
}


const checkingFile = async(req: Request, res: Response, next: NextFunction) => {
    const file = req?.file ? req?.file : undefined;
    const fileSize = file?.size ? file?.size : null; 
    const maxSize = 2000000;

    console.log(`filename ${file?.originalname}`)

    if(fileSize as number > maxSize) {
         res.status(StatusCodes.FORBIDDEN).json({msg: "file size too is large"})
         return;
    }

    // res.status(StatusCodes.OK).json({"file": file?.originalname})
    return next();
}


export { checkingFile, gridStorage }