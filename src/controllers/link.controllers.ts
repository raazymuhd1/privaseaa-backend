import { Request, Response } from "express";
import { Users } from "../models/users.model";
import { Links } from "../models/links.model";
import { StatusCodes } from "http-status-codes";
import { exec } from "node:child_process";


const createLink = async(req: Request, res: Response): Promise<any> => {
    const { username } = req.params;
    const { title, linkType, amountType, amount, desc } = req.body
    const file = req?.file;
    const user = await Users.findOne({username})

    if(title && linkType && amountType && amount && desc) {
        const newLink = new Links({ 
            title,
            linkType,
            amountType,
            amount,
            description: desc,
            filename: `${user?.username}-${file?.originalname}`,
         })

         if(user) {
             newLink.save()
             const updatedUser = await Users.updateOne({ username }, {
                $addToSet: { links: newLink?.id }
             })
             if(updatedUser.acknowledged) {
                res.status(StatusCodes.OK).json({ msg: "new link has created" })
                return;
             }
         }

         res.status(StatusCodes.BAD_REQUEST).json({ msg: "cannot create a link for unregistered user" })
    }


    res.json({ msg: "file uploaded" })
}



export { createLink }