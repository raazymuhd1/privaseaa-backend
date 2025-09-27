import express, { RequestHandler, Response } from "express"
import { fileStorage } from "../app"
import multer, { StorageEngine } from "multer"
import { checkingFile } from "../middlewares/filehandling.middlewares"
import { createLink } from "../controllers/link.controllers"
import { checkUser } from "../middlewares/auth.middlewares"

const router = express.Router()
const upload = multer({ 
    storage: fileStorage as unknown as StorageEngine, 
})

router.get("/link/:username/all", () => {})



router.post("/link/:username/new", 
    checkUser, 
    upload.single("linkFile"), 
    checkingFile, 
    createLink
)

export default router;
