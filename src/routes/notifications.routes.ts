import { Router } from "express";
import { notifyPayment } from "../controllers/notifications.controllers";
import asyncHandler from "express-async-handler"

const router = Router();

router.post("/notification", asyncHandler(notifyPayment))

export default router;