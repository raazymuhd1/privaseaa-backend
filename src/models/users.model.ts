import mongoose, { model, Document, Types } from "mongoose"
import { ActivitySchema } from "./activityTracker.model"
import { LinksSchema } from "./links.model"
import bcrypt from "bcryptjs"
import * as secp256k1 from "@noble/secp256k1"

interface Balances {
  tokenAddress: `0x${string}`;
  balance: string;
}

interface IUser extends Document {
  username: string;
  pin: string;
  walletAddress: string;
  links: typeof LinksSchema[];
  activityTrackers: typeof ActivitySchema[];
  metaAddress: secp256k1.Bytes;
  viewKey: {
     pubKey: secp256k1.Bytes,
     privKey: secp256k1.Bytes,
  },
  spendKey: {
     pubKey: secp256k1.Bytes,
     privKey: secp256k1.Bytes,
  };
  stealthAddresses?: string[];
  balances?: Balances;
  comparePin(actualPin: string): boolean;
}

// SCHEMA
export const UserSchema = new mongoose.Schema<IUser>({
    username: { type: String, required: [true, "please provide your username"], index: true, maxLength: 100, unique: true }, // this field will be the index
    pin: { type: String },
    walletAddress: { type: String, required: [true, "you must be connect it your wallet"], unique: true },
    links: [{ type: Types.ObjectId, ref: "Links" }],
    activityTrackers: [{ type: Types.ObjectId, ref: "ActivityTrackers" }],
    metaAddress: { type: Buffer, required: [true, "meta address is required"] },
    viewKey: {
       pubKey: { type: Buffer, required: [true, "each user must have a viewing key"] },
       privKey: { type: Buffer, required: [true, "each user must have a viewing key"] }
    },
    spendKey: {
        pubKey: { type: Buffer, required: [true, "each user must have a spending key"] },
        privKey: { type: Buffer, required: [true, "each user must have a spending key"] },
    },
    stealthAddresses: {
        type: [String],
        unique: true,
        default: []
    },
    balances: {
      tokenAddress: String,
      balance: String
    }
}, {
    timestamps: true,
})

// UserSchema.method("comparePin", function(actualPin: string) {
//     console.log(`comparing pin`)
//     return bcrypt.compareSync(actualPin, this.pin);
// })
// schema hooks

UserSchema.methods.comparePin = function(actualPin: string) {
    console.log(`comparing pin`)
    return bcrypt.compareSync(actualPin, this.pin);
}

// any hook should be defined before the model definition
UserSchema.pre("save", async function (next) {
  if (!this.isModified("pin")) return next();

  try {
    // validate raw input pin before hashing
    if (!/^[0-9]{4}$/.test(this.pin)) {
      return next(new Error("PIN must be exactly 4 digits"));
    }

    const salt = await bcrypt.genSalt(10);
    this.pin = await bcrypt.hash(this.pin, salt);
    next();
  } catch (err) {
    next(err as Error);
  }
});

UserSchema.pre("updateOne", async function(next) {
    const update = this.getUpdate() as any;
    let updatedPin = update?.$set?.pin;
    
    try {
      if(updatedPin) {
           if (!/^[0-9]{4}$/.test(updatedPin)) {
              return next(new Error("PIN must be exactly 4 digits"));
          }
  
          const salt = await bcrypt.genSalt(10);
          updatedPin = await bcrypt.hash(updatedPin, salt);
          next();
      }
    } catch (error) {
        console.log(`error on pre updateOne ${error}`)
    }
})


export const Users = model("Users", UserSchema)


