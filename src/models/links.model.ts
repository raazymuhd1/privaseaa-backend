import mongoose, { model, Schema } from "mongoose";

export const LinksSchema = new Schema({
    title: { type: String, required: [true, "must provide a title"] },
    linkType: { type: String, required: [true, "type is required"] },
    amountType: { type: String, required: true },
    amount: { type: String, required: [true, "fixed amount for fixed amount type"] },
    // file: { }
    description: { type: String, maxLength: 300, default: "" },
    filename: { type: String, default: "" },
})

export const Links = model("Links", LinksSchema)