import { Request, Response } from "express";
import { Users } from "../models/users.model";
import { Links } from "../models/links.model";
import { StatusCodes } from "http-status-codes";
import mongoose from "mongoose";


const createLink = async(req: Request, res: Response): Promise<any> => {
    const { currentUsername } = req.params;
    const { title, linkType, amountType, amount, description, watchCount } = req.body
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
        author: user?._id,
        title,
        linkType,
        amountType,
        amount,
        watchCount,
        description,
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


const updateLinkMetadata = async(req: Request, res: Response) => {

}


const linkWatchCount = async(req: Request, res: Response) => {
    const { currentUsername, linkId } = req.params;
    const user = await Users.findOne({ username: currentUsername });
    const link = await Links.findOne({ _id: linkId }).populate("author") ;

    if(String(link?.author?._id) != String(user?._id)) {
        res.status(StatusCodes.NOT_FOUND).json({ msg: "user not found, can't update the link" })
        return;
    }

    const updatedLink = await Links.updateOne({ _id: linkId }, {
        $set: { watchCount: Number(link?.watchCount) + 1 }
    })

    if(!updatedLink.acknowledged) {
          res.status(StatusCodes.BAD_REQUEST).json({ msg: "watch counting failed", count: link?.watchCount })
         return;
    }
    res.status(StatusCodes.OK).json({ msg: "watch counted with 1" })
}


const getAllCreatedLinks = async(req: Request, res: Response) => {
     const { currentUsername } = req.params;
     const user = await Users.findOne({ username: currentUsername })
     const userLinks = await Links.find({ author: { $eq: user?._id } })

     if(userLinks && userLinks?.length > 0) {
         res.status(StatusCodes.OK).json({ links: userLinks, linksCount: userLinks?.length })
         return;
     }

     res.status(StatusCodes.NOT_FOUND).json({ msg: "no links found for this user" })
     return;
}


const getSingleLink = async(req: Request, res: Response) => {
    const { currentUsername } = req.params;
    const { linkId } = req.query;
     const user = await Users.findOne({ username: currentUsername })
     const userLink = await Links.findOne({
        $and: [
            { author: { $eq: user?._id } },
            { _id: linkId }
        ]
     })

     if(userLink) {
         res.status(StatusCodes.OK).json({ link: userLink })
         return;
     }

     res.status(StatusCodes.NOT_FOUND).json({ msg: "no links found for this user" })
     return;

}


const retrieveFile = async(req: Request, res: Response) => {
      const { filename } = req.params;
     
}


const removeAllLinks = async(req: Request, res: Response) => {
       const { username } = req.params;
       const user = await Users.findOne({username});

       if(!user) {
           res.status(StatusCodes.NOT_FOUND).json({ msg: "user not found" })
           return;
        }
        
        const deletedLinks = await Links.deleteMany({ _id: { $in: user?.links } })
        if(!deletedLinks.acknowledged) {
            res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ msg: "links deletion failed" })
            return
       }
       user.links = []
       const userSaved = await user.save()
       userSaved.isModified("links")
       res.status(StatusCodes.OK).json({ msg: "all links related to this user are deleted", user: user.username })
}


export { createLink, getAllCreatedLinks, getSingleLink, removeAllLinks, linkWatchCount, retrieveFile }