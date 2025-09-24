import { Response, Request, NextFunction } from "express"
import { Users } from "../models/users.model"


const setupUsername = async(req: Request, res: Response, next: NextFunction) => {
    const { username, walletAddress } = req.body;
    checkingUsernameAvailability(username, res)

    // im using 'express-async-handler' for async error handling, so theres no need to wrap in try/catch and pass into next() or with promises
    const newUser = new Users({ username, pin: "0 0 0 0", walletAddress })
    res.status(200).json({ user: newUser, msg: "username created" })
}

const setupPin = async(req: Request, res: Response) => {

}


async function checkingUsernameAvailability(username: string, res: Response) {
      const matchUsername = await Users.findOne({ username });
      if(matchUsername == undefined || matchUsername == null) {
          return res.json({ msg: "Username has been taken" })
      }
}

export { setupUsername, setupPin }