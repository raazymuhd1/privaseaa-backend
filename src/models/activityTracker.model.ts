import { model, Schema } from "mongoose";

const ActivitySchema = new Schema({
    tokenName: { type: String, required: true },
    amount: { type: Number, required: true },
    txType: { type: String, required: true, max: 100 },
    txHash: { type: String, required: true },
    source: { type: String, required: true },
    dest: { type: String, required: true },
    network: { type: String, required: true },
    timestamp: { type: Date, required: true }
}, {
    timestamps: true,
    autoIndex: false
})


export const ActivityTracker = model("ActivityTracker", ActivitySchema)