import { Response, Request, NextFunction } from "express"
import { Users } from "../models/users.model"
import { StatusCodes } from "http-status-codes";
import { redisClient } from "../app";
import { flushCachedData } from "../helpers";

/**
 * @dev setup a username
 * @param req request
 * @param res response
 * @param next next execution
 * @returns 
 */
const setupUsername = async(req: Request, res: Response) => {
    const { username, walletAddress, pin } = req.body;
    // im using 'express-async-handler' for async error handling, so theres no need to wrap in try/catch and pass into next() or with promises
        if(!username || !walletAddress || !pin) {
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "missing required fields" })
            return;
        }

        const newUser = new Users({ username, pin, walletAddress })

        if(newUser.isNew) {
            flushCachedData("new", "",newUser?.username as string)
            await newUser.save()
            console.log(`new username cached`)
            res.status(200).json({ user: newUser, msg: "username created" })
            return;
        }

        res.status(StatusCodes.BAD_REQUEST).json({ msg: "no username available, it has been taken" })
        return;
}

// #TODO: encrypt the pin
const setupPin = async(req: Request, res: Response) => {
      const { pin } = req.body;
      const { currentUsername } = req.params

       if(!pin || !currentUsername) {
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "missing required field" })
            return;
        }

        const user = await Users.findOne({ username: currentUsername })
        if(!user) {
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "username is not found" })
            return;
        }

      const updatedUser = await Users.updateOne({ username: currentUsername }, {
         $set: { pin }
      })

      if(!updatedUser.acknowledged) {
          res.status(StatusCodes.BAD_REQUEST).json({ msg: "setup pin failed" })
          return;
        }
        
      res.status(StatusCodes.OK).json({msg: "pin has been set"})
      return;
}

// UPDATE
const updateUsername = async(req: Request, res: Response) => {
     const { username } = req.body;
     const { currentUsername } = req.params;
     const lookupUser = await Users.findOne({ username: currentUsername })

     if(lookupUser) {
         const updatedUser = await Users.updateOne({ username: currentUsername }, {
             $set: { username },
            })
            
        flushCachedData("update", currentUsername as string, username as string);
         if(updatedUser.acknowledged) {
             res.status(StatusCodes.OK).json({ msg: "username has been updated" })
            return;
        }
     }

    res.status(StatusCodes.BAD_REQUEST).json({ msg: "username is not found, update failed" })
    return;
}


const getUser = async(req: Request, res: Response, next: NextFunction) => {
      const { username } = req.params;
      const user = await Users.find({ username })
      const client = await redisClient;
      const cachedUser = await client?.sRandMember(`user:${username}`) 
      
      if(user) {
        res.status(StatusCodes.OK).json({ user, cachedUser })
        return;
      }

      return res.status(StatusCodes.NOT_FOUND).json({ msg: "no user found" })
}

async function checkingPin(req: Request, res: Response) {
    const { username, pin } = req.query;
    const user = await Users.findOne({ username })

    if(user?.comparePin((String(pin)))) {
        return res.status(200).json({ msg: "pin matches" })
    }
    return res.status(404).json({ msg: "pin didn't matches" })
}

const deleteUser = async(req: Request, res: Response) => {
      const deletedUsers = await Users.deleteMany();

      res.status(StatusCodes.OK).json({ msg: "all users deleted", deletedUsers})
}


// HELPER FUNCTIONS
function checkingUsernameAvailability(lookupUsername: string, checkUsername: string) {
       const matchUsername = lookupUsername == checkUsername
       if(matchUsername) {
           return false
       }
       return true;
}


export { setupUsername, setupPin, updateUsername, getUser, deleteUser, checkingPin }