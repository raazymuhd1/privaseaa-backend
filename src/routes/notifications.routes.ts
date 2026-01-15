import { Router } from "express";
import { notifyPayment } from "../controllers/notifications.controllers";
import asyncHandler from "express-async-handler"

const router = Router();
// POST
router.post("/notify", asyncHandler(notifyPayment))

// GET

export default router;