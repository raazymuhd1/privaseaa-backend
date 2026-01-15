import { Response, Request, NextFunction } from "express"
import { Users } from "../models/users.model"
import { StatusCodes } from "http-status-codes";
import { redisClient } from "../app";
import { flushCachedData } from "../helpers";
import { StealthAddressUtils, StealthMetaUtils } from "../helpers/stealthUtils";
import * as secp256k1 from "@noble/secp256k1"

// initialize a stealthMeta class
const stealthMetaUtils = new StealthMetaUtils()
const stealthAddressUtils = new StealthAddressUtils(stealthMetaUtils)

/**
 * @dev generate new stealth address for each recipient
 * @param req - request
 * @param res - response 
 */
const newStealthAddress = async(req: Request, res: Response) => {
    const { username } = req.params;
    const user = await Users.findOne({ username });
    const stealthData = stealthAddressUtils.generateStealthAddress(user?.metaAddress as secp256k1.Bytes)
    
    if(stealthData) {
        res.status(StatusCodes.OK).json({ data: stealthData, msg: "stealth address created" })
        return;
    } else {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ data: null, msg: "stealth address creation failed" })
        return;
    }
}

async function checkingStealthAddress(req: Request, res: Response) {
    const { stealthAddr, ephemPubKey, viewPrivKey, spendPubKey, viewTag } = req.body;

    if(!(stealthAddr || ephemPubKey || viewPrivKey || spendPubKey || viewTag)) {
        res.status(StatusCodes.BAD_REQUEST).json({ data: null, msg: "missing required data" })
        return;
    }

    const result = stealthAddressUtils.checkStealthAddress(
        stealthAddr,
        ephemPubKey,
        viewPrivKey,
        spendPubKey,
        viewTag
    );

    res.status(StatusCodes.OK).json({ data: result, msg: "check completed" })
    return
}

async function trackingBalances(req: Request, res: Response) {
    const { stealthAddr, tokenAddress, balance } = req.body;
    const { username } = req.params;

    if(!(stealthAddr || tokenAddress || balance || username)) {
        res.status(StatusCodes.BAD_REQUEST).json({ data: null, msg: "missing required data" })
        return
    }

    const user = await Users.findOneAndUpdate({ username }, {
        $push: {
            stealthAddresses: [stealthAddr]
        },
        $set: {
            balances: {
                tokenAddress,
                balance
            }
        }
    })

    if(!user?.isModified) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ data: null, msg: "user balance data are not updated" })
        return;
    } 

     res.status(StatusCodes.OK).json({ data: { stealthAddr, tokenAddress, balance }, msg: "user balance data are updated" })
     return;

}

/**
 * @dev setup a username
 * @param req request
 * @param res response
 * @param next next execution
 * @returns 
 */
const setupUsername = async(req: Request, res: Response) => {
    const { username, walletAddress } = req.body;
    // im using 'express-async-handler' for async error handling, so theres no need to wrap in try/catch and pass into next() or with promises
        if(!username || !walletAddress) {
            res.status(StatusCodes.BAD_REQUEST).json({ msg: "missing required fields" })
            return;
        }

        const viewKeys = stealthMetaUtils.generateKeyPairs()
        const spendKeys = stealthMetaUtils.generateKeyPairs()
        const metaAddress = stealthMetaUtils.generateMetaAddress(spendKeys.pubKey, viewKeys.pubKey)
        const metaAddrToString = stealthMetaUtils.toHex(metaAddress);
        // const viewPubkeyStr = stealthMetaUtils.toHex(viewKeys.pubKey);
        // const parsedMeta = stealthMetaUtils.parseMetaAddresses(metaAddress)

        // console.log(`viewPubkey ${viewPubkeyStr}`);
        // console.log(`parsed meta address ${stealthMetaUtils.toHex(parsedMeta?.spendPubKey as secp256k1.Bytes)}`);

        const newUser = new Users({ username, walletAddress, 
        metaAddress: Buffer.from(metaAddress),
        viewKey: {
            pubKey: Buffer.from(viewKeys.pubKey),
            privKey: Buffer.from(viewKeys.privKey)
        },
        spendKey: {
            pubKey: Buffer.from(spendKeys.pubKey),
            privKey: Buffer.from(spendKeys.privKey)
        } 
        })

        if(newUser.isNew) {
            flushCachedData("new", "",newUser?.username as string)
            await newUser.save()
            console.log(`new username cached`)
            res.status(StatusCodes.OK).json({ user: newUser, msg: "username created", extraData: metaAddrToString })
            return;
        }

        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ msg: "no username available, it has been taken" })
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


const signinWithPin = async(req: Request, res: Response) => {
       const { pin } = req.body;
       const { currentUsername } = req.params;
       const user =  await Users.findOne({ username: currentUsername })

       if(pin != user?.pin) {
           res.status(StatusCodes.FORBIDDEN).json({ msg: "pin doesn't matches, try again" });
           return;
       }

       console.log(`signin went successfully`)
       res.status(StatusCodes.OK).json({ msg: "signin successfull" })
}


// UPDATE
const updateUsername = async(req: Request, res: Response) => {
     const { username } = req.body;
     const { currentUsername } = req.params;
     const lookupUser = await Users.findOne({ username: currentUsername })

     if(lookupUser) {
         const updatedUser = await Users.updateOne({ username: currentUsername }, {
             $set: { username, pinIsSet: true },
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


const getUser = async(req: Request, res: Response) => {
      const { wallet } = req.params;
      const user = await Users.findOne({ walletAddress: wallet })
    //   const client = await redisClient;
    //   const cachedUser = await client?.sRandMember(`user:${username}`) 
      
      if(user) {
        res.status(StatusCodes.OK).json({ user })
        return;
      }

      res.status(StatusCodes.NOT_FOUND).json({ msg: "no user found" })
      return 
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

const deleteUserFromRedis = (req: Request, res: Response) => {
    const client = redisClient.then(client => client);
    const { username } = req.params;
    const userExists = client.then(cl => cl?.sRandMember(`user:${username}`))

    userExists.then(user => {
         if(user && user?.length > 0) {
             client.then(cl => cl?.sRem(`user:${username}`, username)) 
             res.status(StatusCodes.OK).json({ msg: "user deleted from redis", user: username})
             return
         }

         res.status(StatusCodes.NOT_FOUND).json({ msg: "no user found on redis", user})
         return
    })

}

// HELPER FUNCTIONS
async function checkingUsername(req: Request, res: Response, next: NextFunction) {
       const { username } = req.params;
       const client = await redisClient;
       const isUserExists = await client?.sRandMember(`user:${username}`)
       
       try {
           if(isUserExists) {
               res.status(StatusCodes.BAD_REQUEST).json({ msg: "username has been taken", username })
               return;
           }
    
           res.status(StatusCodes.OK).json({ msg: `${username} is available to use`, username })
           return;
       } catch (error) {
           console.log(`getting username error ${error}`)
           next(error)
       }
}


export { 
    newStealthAddress,
    checkingStealthAddress,
    trackingBalances,
    setupUsername, 
    setupPin, updateUsername, 
    getUser, deleteUser, checkingPin, checkingUsername, deleteUserFromRedis,
    signinWithPin
}