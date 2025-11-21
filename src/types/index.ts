import { Request } from "express";
import { Types } from "mongoose";
import * as secp256k1 from "@noble/secp256k1"

interface Req extends Request {
    userId: Types.ObjectId;
}


namespace Stealth {
    export interface IKeypair {
        pubKey: secp256k1.Bytes;
        privKey: secp256k1.Bytes
    }
    
    // / <reference path="" />
    
    export interface MetaAddresskey {
        spendPubKey: secp256k1.Bytes;
        viewPubKey: secp256k1.Bytes
    }
    
    export type HexString = string;
    
    
    export type StealthGenData = {
        stealthAddress: string;
        ephemPubkey: string;
        viewTag: string;
    }
    
    
    export interface IStealthMeta {
        generateKeyPairs(): IKeypair;
        generateMetaAddress(spendPubkey: secp256k1.Bytes, viewPubkey: secp256k1.Bytes): secp256k1.Bytes;
        parseMetaAddresses(metaAddress: secp256k1.Bytes): MetaAddresskey | undefined;
        toHex(bytes: secp256k1.Bytes): HexString;
    }
}

export { Req, Stealth }