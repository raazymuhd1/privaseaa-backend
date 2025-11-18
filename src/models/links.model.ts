import mongoose, { model, Schema, Types } from "mongoose";

export const LinksSchema = new Schema({
    author: { type: Types.ObjectId, ref: "Users", required: true },
    title: { type: String, required: [true, "must provide a title"] },
    linkType: { type: String, required: [true, "type is required"] },
    amountType: { type: String, required: true },
    amount: { type: String, required: [true, "fixed amount for fixed amount type"] },
    description: { type: String, maxLength: 300, default: "" },
    watchCount: { type: Number, min: 0, default: 0 },
    filename: { type: String, default: "" },
    network: { type: String, defualt: "ethereum" }
})

export const Links = model("Links", LinksSchema)