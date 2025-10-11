import express from "express"
import { fileStorage } from "../app"
import multer, { StorageEngine } from "multer"
import { checkingFile } from "../middlewares/filehandling.middlewares"
import { createLink, getAllCreatedLinks, removeAllLinks } from "../controllers/link.controllers"
import { checkUser } from "../middlewares/auth.middlewares"

const router = express.Router()
const upload = multer({ 
    storage: (fileStorage as unknown) as StorageEngine, 
})

router.get("/link/:currentUsername/all", checkUser, getAllCreatedLinks)
// create link with file
router.post("/link/:currentUsername/new", 
    checkUser, 
    upload.single('linkFile'), 
    checkingFile, 
    createLink
)

router.post("/link/:currentUsername/new-link", 
    checkUser, 
    createLink
)

router.delete("/link/:username/delete-all", removeAllLinks)

export default router;
