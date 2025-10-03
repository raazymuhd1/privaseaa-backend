import express from "express"
import { setupUsername, setupPin, getUser, deleteUser, checkingPin, updateUsername, checkingUsername } from "../controllers/auth.controllers";
import asyncHandler from "express-async-handler"
import { checkUser, checkingUsernameAvailability, rateLimitRedis } from "../middlewares/auth.middlewares"

const router = express.Router();

router.post("/user/set-username", 
    rateLimitRedis, 
    checkingUsernameAvailability, 
    asyncHandler(setupUsername)
)

router.put("/user/:currentUsername", checkUser, checkingUsernameAvailability, asyncHandler(updateUsername))

router.put("/:currentUsername/set-pin", checkUser, asyncHandler(setupPin))

router.get("/get-user/:wallet", asyncHandler(getUser))
router.get("/user/:username", asyncHandler(checkingUsername))

// testing routes
router.delete("/delete-users", asyncHandler(deleteUser))
router.get("/check-pin", checkingPin)

export default router;