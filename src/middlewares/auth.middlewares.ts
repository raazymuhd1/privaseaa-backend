import { Request, Response, NextFunction } from "express"
import { Users } from "../models/users.model"
import { StatusCodes } from "http-status-codes";
import { redisClient } from "../app";

/**
 * @dev user checking when setting up a pin
 * @param req 
 * @param res 
 * @param next 
 * @returns 
 */
const checkUser = async(req: Request, res: Response, next: NextFunction) => {
    const { currentUsername } = req.params;
    // if there's a user with that username, then go to the next route
    const user = await Users.findOne({ username: currentUsername });

    console.log(`file received ${req?.file?.originalname}`)
    
    try {
        if(!user) {
            console.log(`username didn't matches`)
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "username couldn't be found" })
            return;
        }
        console.log(`username matches`)
        return next();
    } catch (error) {
        // res.status(StatusCodes.BAD_REQUEST).json({ msg: "no user with that username" });
        return next(error);
    }
}

/**
 * @dev rate limiting the request to the redis server
 * @param req 
 * @param res 
 * @param next 
 */
const rateLimitRedis = (req: Request, res: Response, next: NextFunction) => {
     const client = Promise.resolve(redisClient);
     const { username } = req.body;
     const rateCount = client.then(cl => cl?.get(`${username}:rate-count`));

    try {
        rateCount.then(rate => {
            if(Number(rate) > 15) {
                res.status(StatusCodes.FORBIDDEN).json({ msg: "too many request, come back later" });
                setTimeout(() => client.then(cl => cl?.set(`${username}:-rate-count`, 0)) ,15000)
                return;
            }

           return next()
        })

    } catch (error) {
        console.log(`rate limiting error ${error}`)
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({msg: `rate limiting error ${error}`})
        next(error)
    }
}

/**
 * @dev checking username availability
 * @param req 
 * @param res 
 * @param next 
 */
const checkingUsernameAvailability = (req: Request, res: Response, next: NextFunction) => {
     const client = Promise.resolve(redisClient);
     const {username} = req.body;
     client?.then(cl => cl?.set(`${username}:-rate-count`, 0))

     try {
        const cachedUser = client.then(cl => cl?.sRandMember(`user:${username}`));
        cachedUser.then(cached => {
            if(cached) {
                client.then(rate => rate?.incr(`${username}:rate-count`))
                res.status(StatusCodes.FORBIDDEN).json({ msg: "username has been taken, please try again" })
                return;
            }

            return next();
        })
     } catch (error) {
        console.log(`username checking error ${error}`)
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ msg: `username checking error ${error}` })
        next(error)
     }
}

export { 
    checkUser ,
    checkingUsernameAvailability,
    rateLimitRedis
}