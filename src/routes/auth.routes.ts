import express from "express"
import { setupUsername, setupPin } from "../controllers/auth.controllers";
import asyncHandler from "express-async-handler"

const router = express.Router();
router.post("/set-username", asyncHandler(setupUsername))
router.post("/set-pin", asyncHandler(setupPin))

export default router;