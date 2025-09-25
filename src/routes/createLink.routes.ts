import express, { Request, RequestHandler, Response } from "express"
import { fileStorage } from "../app"
import multer, { StorageEngine } from "multer"
import { checkingFile } from "../middlewares/filehandling.middlewares"
import { Req } from "../types"
import { Users } from "../models/users.model";

const router = express.Router()
const upload = multer({ 
    storage: fileStorage as unknown as StorageEngine, 
})

router.get("/link/:user/all", () => {})

const createLink = async(req: Req, res: Response): Promise<any> => {
    const { user } = req.params;
    const userFind = await Users.findOne({ username: user })
    req.userId = userFind?.id;

    console.log(`userFindId ${req.userId}-${req.file?.originalname}`)
    console.log(`userFindId ${req.userId}-${req.file?.mimetype}`)
    res.json({ msg: "file uploaded" })
}

router.post("/link/:user/new", upload.single("linkFile"), checkingFile, (createLink as unknown) as RequestHandler)

export default router;
