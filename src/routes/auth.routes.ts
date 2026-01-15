import express from "express"
import { setupUsername, setupPin, getUser, deleteUser, checkingPin, updateUsername, checkingUsername, signinWithPin, deleteUserFromRedis, newStealthAddress, checkingStealthAddress } from "../controllers/auth.controllers";
import asyncHandler from "express-async-handler"
import { checkUser, checkingUsernameAvailability, rateLimitRedis } from "../middlewares/auth.middlewares"

const router = express.Router();

// POST
router.post("/user/set-username", 
    rateLimitRedis, 
    checkingUsernameAvailability, 
    asyncHandler(setupUsername)
)
router.post('/user/:currentUsername', checkUser, signinWithPin)

// PUT
router.put("/user/:currentUsername", checkUser, checkingUsernameAvailability, asyncHandler(updateUsername))

router.put("/user/:currentUsername/set-pin", checkUser, asyncHandler(setupPin))

// GET
// getting new stealth address
router.get("/user/:username/stealth-address", asyncHandler(newStealthAddress))
router.get("/user/check-stealth-address", asyncHandler(checkingStealthAddress));
router.get("/get-user/:wallet", asyncHandler(getUser))
router.get("/user/:username", asyncHandler(checkingUsername))

// DELETE
// testing routes
router.delete("/users/delete", asyncHandler(deleteUser))
router.delete("/user/:username/delete", asyncHandler(deleteUserFromRedis))
router.get("/check-pin", checkingPin)

export default router;