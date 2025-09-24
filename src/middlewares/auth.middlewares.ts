import { Request, Response, NextFunction } from "express"
import { Users } from "../models/users.model"
import { StatusCodes } from "http-status-codes";

const checkUser = async(req: Request, res: Response, next: NextFunction) => {
    const { username } = req.params;
    const user = await Users.findOne({ username });
    // if there's a user with that username, then go to the next route
    if(user?.username == username) {
        next();
    }

    res.status(StatusCodes.BAD_REQUEST).json({ msg: "no user with that username" });
    return;
}

export { 
    checkUser 
}