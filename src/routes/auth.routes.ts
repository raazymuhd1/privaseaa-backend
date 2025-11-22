import express from "express"
import { setupUsername, setupPin, getUser, deleteUser, checkingPin, updateUsername, checkingUsername, signinWithPin, deleteUserFromRedis, newStealthAddress } from "../controllers/auth.controllers";
import asyncHandler from "express-async-handler"
import { checkUser, checkingUsernameAvailability, rateLimitRedis } from "../middlewares/auth.middlewares"

const router = express.Router();

router.post("/user/set-username", 
    rateLimitRedis, 
    checkingUsernameAvailability, 
    asyncHandler(setupUsername)
)
router.post('/user/:currentUsername', checkUser, signinWithPin)



router.put("/user/:currentUsername", checkUser, checkingUsernameAvailability, asyncHandler(updateUsername))

router.put("/user/:currentUsername/set-pin", checkUser, asyncHandler(setupPin))

// getting new stealth address
router.get("/user/stealth-address", asyncHandler(newStealthAddress))
router.get("/get-user/:wallet", asyncHandler(getUser))
router.get("/user/:username", asyncHandler(checkingUsername))

// testing routes
router.delete("/user/delete-users", asyncHandler(deleteUser))
router.delete("/user/:username/delete-user", asyncHandler(deleteUserFromRedis))
router.get("/check-pin", checkingPin)

export default router;