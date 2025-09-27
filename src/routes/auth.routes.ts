import express from "express"
import { setupUsername, setupPin, getUser, deleteUser, checkingPin, updateUsername } from "../controllers/auth.controllers";
import asyncHandler from "express-async-handler"
import { checkUser, checkingUsernameAvailability, rateLimitRedis } from "../middlewares/auth.middlewares"

const router = express.Router();

router.post("/user/set-username", rateLimitRedis, checkingUsernameAvailability, asyncHandler(setupUsername))
router.put("/user/:oldUsername", asyncHandler(updateUsername))
router.put("/:username/set-pin", checkUser, asyncHandler(setupPin))


// testing routes
router.delete("/delete-users", asyncHandler(deleteUser))
router.get("/get-user/:username", asyncHandler(getUser))
router.get("/check-pin", checkingPin)

export default router;