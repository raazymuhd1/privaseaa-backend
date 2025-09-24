import { model, Schema, Types } from "mongoose";

export const ActivitySchema = new Schema({
    tokenName: { type: String, required: true },
    amount: { type: Number, required: true },
    txType: { type: String, required: true, maxLength: 20, enum: ["incoming", "outgoing"] },
    txHash: { type: String, required: true },
    source: { type: String, required: true },
    dest: { type: String, required: true },
    network: { type: String, required: true, enum: ["solana-devnet", "sepolia", "mainnet", "aptos-devnet", "sui-devnet"] },
    timestamp: { type: Date, required: true },
    user: { type: Types.ObjectId, ref: "user", required: true }
}, {
    timestamps: true,
})


export const ActivityTracker = model("ActivityTracker", ActivitySchema)