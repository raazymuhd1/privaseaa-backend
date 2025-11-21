import * as secp256k1 from "@noble/secp256k1"
import { keccak_256 } from "@noble/hashes/sha3.js"
import { ethers } from "ethers";
interface IKeypair {
    pubKey: secp256k1.Bytes;
    privKey: secp256k1.Bytes
}

// / <reference path="" />

interface MetaAddresskey {
    spendPubKey: secp256k1.Bytes;
    viewPubKey: secp256k1.Bytes
}

type HexString = string;


type StealthGenData = {
    stealthAddress: string;
    ephemPubkey: string;
    viewTag: string;
}


interface IStealthMeta {
    generateKeyPairs(): IKeypair;
    generateMetaAddress(spendPubkey: secp256k1.Bytes, viewPubkey: secp256k1.Bytes): secp256k1.Bytes;
    parseMetaAddresses(metaAddress: secp256k1.Bytes): MetaAddresskey | undefined;
    toHex(bytes: secp256k1.Bytes): HexString;
}


class StealthMetaUtils implements IStealthMeta {

    /**
     * @dev generate random keypairs for spending | viewing | ephemeral keys
     * @returns IKeypair = any keypair
     */
    public generateKeyPairs(): IKeypair {
        const privKey = secp256k1.utils.randomSecretKey();
        const pubKey = secp256k1.getPublicKey(privKey);

        return {
            privKey,
            pubKey
        }
    }

    public generateMetaAddress(spendPubkey: secp256k1.Bytes, viewPubkey: secp256k1.Bytes): Uint8Array {
        const metaAddresses = new Uint8Array(66);
        metaAddresses.set(spendPubkey, 0)
        metaAddresses.set(viewPubkey, 33)
        return metaAddresses
    }


    public parseMetaAddresses(metaAddress: secp256k1.Bytes): MetaAddresskey | undefined {
        if(!metaAddress) return;
        const spendPubkey = metaAddress.slice(0, 33);
        const viewPubkey = metaAddress.slice(33, 66)

        return {
            spendPubKey: spendPubkey,
            viewPubKey: viewPubkey
        }
    }

    public toHex(bytes: secp256k1.Bytes): HexString {
        const strOfKey: HexString = Array.from(bytes)
        .map(b => b.toString(16).padStart(2, "0"))
        .join('')
        return strOfKey
    }

}


class StealthAddressUtils {
    private stealthMetaUtils;

    constructor(stealthMeta: IStealthMeta) {
        if(!stealthMeta) return
        this.stealthMetaUtils = stealthMeta;
    }

    public generateStealthAddress(metaAddress: secp256k1.Bytes): StealthGenData {
        //         Generate a random 32-byte entropy ephemeral private key 
        const ephemPrivKey = secp256k1.utils.randomSecretKey()
        // Derive the ephemeral public key from 
        const ephemPubKey = secp256k1.getPublicKey(ephemPrivKey)
        // const stealthMetaUtils = new StealthMetaUtils()
        // Parse the spending and viewing public keys, from the stealth meta-address.
        const { spendPubKey, viewPubKey } = (this.stealthMetaUtils?.parseMetaAddresses(metaAddress)) as MetaAddresskey;
        // A shared secret is computed as 
        const sharedSecret = secp256k1.getSharedSecret(
            ephemPrivKey,
            viewPubKey,
            true
        )
        // The secret is hashed 
        const hashedSecret = keccak_256(sharedSecret.slice(1))
        // The view tag is extracted by taking the most significant byte 
        // Multiply the hashed shared secret with the generator point 
        const multipliedHashedSecret = secp256k1.getPublicKey(
            hashedSecret,
            true
        )
        const viewTag = ethers.dataSlice(sharedSecret, 0, 1)
        const stealthMeta = new StealthMetaUtils()
        // The recipient’s stealth public key is computed as 
        const stealthPubkey = this.addPublicKeys(
            this.stealthMetaUtils?.toHex(spendPubKey) as string,
            this.stealthMetaUtils?.toHex(multipliedHashedSecret) as string
        )
        // The recipient’s stealth address 
        const stealthAddr = this.pubkeyToAddress(
            stealthPubkey
        )

        return {
            stealthAddress: stealthAddr,
            ephemPubkey: String(this.stealthMetaUtils?.toHex(ephemPubKey)),
            viewTag
        }
    }

    
    public checkStealthAddress(
        stealthAddress: string,
        ephemPubKey: secp256k1.Bytes,
        viewPrivKey: secp256k1.Bytes,
        spendPubKey: secp256k1.Bytes,
        viewTag: string
    ): boolean {
        const sharedSecret = secp256k1.getSharedSecret(
            viewPrivKey,
            ephemPubKey,
            true
        )
        const hashedSecret = keccak_256(sharedSecret)
        const viewTag_ = ethers.dataSlice(hashedSecret, 0, 1) // taking 1 byte from hashed secret
        // check if viewTag matches or not
        if(viewTag_ != viewTag) return false;

        const multipliedHashedSecret = secp256k1.getPublicKey(
            hashedSecret,
            true
        )
       const stealthPubkey = this.addPublicKeys(
            String(this.stealthMetaUtils?.toHex(spendPubKey)),
            String(this.stealthMetaUtils?.toHex(multipliedHashedSecret))
        )
        // The recipient’s stealth address 
        const stealthAddr = this.pubkeyToAddress(
            stealthPubkey
        )
        // checking the computed address with the one on the announcement
        const result = stealthAddr == stealthAddress ? true : false
        return result;
    }
    
    public computeStealthKey(
        stealthAddress: string,
        ephemPubKey: secp256k1.Bytes,
        viewPrivKey: secp256k1.Bytes,
        spendPrivKey: secp256k1.Bytes 
    ): string {
        const sharedSecret = secp256k1.getSharedSecret(viewPrivKey, ephemPubKey, true)
        const hashedSecret = keccak_256(sharedSecret)
        const stealthPrivKey = this.addPublicKeys(String(this.stealthMetaUtils?.toHex(spendPrivKey)), String(this.stealthMetaUtils?.toHex(hashedSecret)))
        return String(this.stealthMetaUtils?.toHex(stealthPrivKey))
    }

    protected addPublicKeys(pubkey1: string, pubkey2: string): secp256k1.Bytes {
        const point1 = secp256k1.Point.fromHex(pubkey1)
        const point2 = secp256k1.Point.fromHex(pubkey2)
        return point1.add(point2).toBytes(true)
    }

    protected pubkeyToAddress(publicKey: secp256k1.Bytes): string {
        const noChecksumAddr = ethers.hexlify(publicKey)
        const stealthAddr = ethers.computeAddress(noChecksumAddr)
        const returnVal = stealthAddr ? stealthAddr : ""
        
        return returnVal
    }


}


const stealthMeta = new StealthMetaUtils()
const stealtAddrUtils = new StealthAddressUtils(stealthMeta)
const viewKeys = stealthMeta.generateKeyPairs()
const spendKeys = stealthMeta.generateKeyPairs()
const metaAddr = stealthMeta.generateMetaAddress(spendKeys.pubKey, viewKeys.pubKey) 
const stealthAddr = stealtAddrUtils.generateStealthAddress(metaAddr);

console.log(`stealth address ${stealthAddr.stealthAddress}`);

export {
    StealthAddressUtils,
    StealthMetaUtils
}