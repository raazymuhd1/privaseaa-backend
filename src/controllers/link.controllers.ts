import { Request, Response } from "express";
import { Users } from "../models/users.model";
import { Links } from "../models/links.model";
import { StatusCodes } from "http-status-codes";

const createLink = async(req: Request, res: Response): Promise<any> => {
    const { currentUsername } = req.params;
    const { title, linkType, amountType, amount, desc } = req.body
    const file = req?.file;
    const user = await Users.findOne({username: currentUsername})

    console.log(req?.file)

    if(!user) {
         res.status(StatusCodes.BAD_REQUEST).json({msg: "username not found"})
         return;    
     }

    if(!title || !linkType || !amountType || !amount) {
        res.status(StatusCodes.BAD_REQUEST).json({ msg: `missing required field` })
        return
    }
    
    const newLink = new Links({ 
        title,
        linkType,
        amountType,
        amount,
        description: desc,
        filename: file ? `${user?.username}-${file?.originalname}` : "",
     })
    console.log(`file received ${file?.originalname}`)

    await newLink.save()
    const updatedUser = await Users.updateOne({ username: currentUsername }, {
        $addToSet: { links: newLink?.id }
        })

    if(!updatedUser.acknowledged) {
        res.status(StatusCodes.BAD_REQUEST).json({ msg: "failed to create a new link" })
        return;
    }

    res.status(StatusCodes.OK).json({ msg: `new link for ${currentUsername} has been created` })
    return;
}


const getAllCreatedLinks = async(req: Request, res: Response) => {
     const { currentUsername } = req.params;
     const userLinks = await Users.findOne({ username: currentUsername }).populate("links");

     if(userLinks && userLinks?.links?.length > 0) {
         res.status(StatusCodes.OK).json({ links: userLinks.links, linksCount: userLinks?.links?.length })
         return;
     }

     res.status(StatusCodes.NOT_FOUND).json({ msg: "no links found for this user" })
     return;
}


export { createLink, getAllCreatedLinks }