import mongoose, { model } from "mongoose"
import { ActivityTracker } from "./activityTracker.model"
import { Links } from "./links.model"

const UserSchema = new mongoose.Schema({
    username: { type: String, required: [true, "please provide your username"], index: true, maxLength: 100, default: "username" }, // this field will be the index
    pin: { 
        type: String, 
        required: [true, "PIN is required"], 
        minLength: 4, 
        maxLength: 4, 
        match: /^[0-9]{,4}/ 
    },
    walletAddress: { type: String, required: [true, "you must be connect it your wallet"] },
    links: { type: [Links] },
    activityTrackers: { type: [ActivityTracker] }
}, {
    timestamps: true,
    autoIndex: false
})

// setting a username as an index
UserSchema.index({ username: 1 })

export const Users = model("User", UserSchema)
