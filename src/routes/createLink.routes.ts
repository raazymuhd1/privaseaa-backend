import express from "express"
import { fileStorage } from "../app"
import multer, { StorageEngine } from "multer"
import { checkingFile } from "../middlewares/filehandling.middlewares"
import { createLink, getAllCreatedLinks } from "../controllers/link.controllers"
import { checkUser } from "../middlewares/auth.middlewares"

const router = express.Router()
const upload = multer({ 
    storage: (fileStorage as unknown) as StorageEngine, 
})

router.get("/link/:currentUsername/all", checkUser, getAllCreatedLinks)

router.post("/link/:currentUsername/new", 
    checkUser, 
    upload.single('linkFile'), 
    checkingFile, 
    createLink
)

export default router;
