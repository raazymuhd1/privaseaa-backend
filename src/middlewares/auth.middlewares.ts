import { Request, Response, NextFunction } from "express"
import { Users } from "../models/users.model"
import { StatusCodes } from "http-status-codes";

const checkUser = async(req: Request, res: Response, next: NextFunction) => {
    const { username } = req.params;
    // if there's a user with that username, then go to the next route
    
    try {
        const user = await Users.findOne({ username });
        if(user?.username.toLowerCase() == String(username).toLowerCase()) {
            console.log(`username matches`)
            next();
            return;
        }
    } catch (error) {
        res.status(StatusCodes.BAD_REQUEST).json({ msg: "no user with that username" });
        return;
    }

}

export { 
    checkUser 
}