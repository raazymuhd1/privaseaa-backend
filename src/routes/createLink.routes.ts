import express from "express"
import { fileStorage } from "../app"
import multer, { StorageEngine } from "multer"
import { checkingFile } from "../middlewares/filehandling.middlewares"
import { createLink, getAllCreatedLinks, linkWatchCount, removeAllLinks, getSingleLink, retrieveFile } from "../controllers/link.controllers"
import { checkUser } from "../middlewares/auth.middlewares"
import asyncHandler from "express-async-handler"

const router = express.Router()
const upload = multer({ 
    storage: (fileStorage as unknown) as StorageEngine, 
})

router.get("/link/:currentUsername/all", checkUser, getAllCreatedLinks)
router.get("/link/:currentUsername", checkUser, asyncHandler(getSingleLink))
router.get("/link/:filename", asyncHandler(retrieveFile))

// create link with file
router.post("/link/:currentUsername/new", 
    checkUser, 
    upload.single('linkFile'), 
    checkingFile, 
    asyncHandler(createLink)
)

router.post("/link/:currentUsername/new-link", 
    checkUser, 
    asyncHandler(createLink)
)
// count link watch
router.put("/link/:currentUsername/:linkId", asyncHandler(linkWatchCount))

router.delete("/link/:username/delete-all", removeAllLinks)

export default router;
