import { Request } from "express";
import { Types } from "mongoose";

interface Req extends Request {
    userId: Types.ObjectId;
}

export { Req }