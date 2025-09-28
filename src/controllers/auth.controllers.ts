import { Response, Request, NextFunction } from "express"
import { Users } from "../models/users.model"
import { StatusCodes } from "http-status-codes";
import { redisClient } from "../app";

/**
 * @dev setup a username
 * @param req request
 * @param res response
 * @param next next execution
 * @returns 
 */
const setupUsername = async(req: Request, res: Response, next: NextFunction) => {
    const { username, walletAddress, pin } = req.body;
    // const lookupUser = await Users.findOne({ username })
    // const isUsernameAvail = checkingUsernameAvailability(username, lookupUser?.username as string)
    // im using 'express-async-handler' for async error handling, so theres no need to wrap in try/catch and pass into next() or with promises
        if(!username || !walletAddress || !pin) {
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "missing required fields" })
            return;
        }

        const newUser = new Users({ username, pin, walletAddress })

        if(newUser.isNew) {
            await newUser.save()
            const client = await redisClient;
            // adding username to redis for caching
            const cacheUser = await client?.sAdd(`user:${newUser?.username}`, String(newUser?.username));
            console.log(`cache user ${cacheUser}`)
            res.status(200).json({ user: newUser, msg: "username created" })
            return;
        }

        res.status(StatusCodes.BAD_REQUEST).json({ msg: "no username available, it has been taken" })
        return;
}


const setupPin = async(req: Request, res: Response) => {
      const { pin } = req.body;
      const { username } = req.params

       if(!pin || !username) {
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "missing required field" })
            return;
        }

        const user = await Users.findOne({ username })
        if(user) {
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "username has been taken, try again" })
            return;
        }

      const updatedUser = await Users.updateOne({ username }, {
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
     const { newUsername } = req.body;
     const { oldUsername } = req.params;
     const lookupUser = await Users.findOne({ username: newUsername })
     const isUsernameAvailable = checkingUsernameAvailability(newUsername as string, lookupUser?.username as string)

     if(isUsernameAvailable) {
         const updatedUser = await Users.updateOne({ username: oldUsername }, {
            $set: { username: newUsername },
         })
    
         if(updatedUser.acknowledged) {
            res.status(StatusCodes.OK).json({ msg: "username has been updated" })
            return;
        }
     }
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ msg: "something went wrong" })
}


const getUser = async(req: Request, res: Response, next: NextFunction) => {
      const { username } = req.params;
      const user = await Users.findOne({ username })
      const client = await redisClient;
      const cachedUser = await client?.sRandMember(`user:${username}`) 
      
      if(user) {
        res.status(StatusCodes.OK).json({ user, cachedUser })
        return;
      }

      res.status(StatusCodes.NOT_FOUND).json({ msg: "no user found" })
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