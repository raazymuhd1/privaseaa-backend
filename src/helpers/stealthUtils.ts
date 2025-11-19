import * as secp256k1 from "@noble/secp256k1"
import { keccak_256 } from "@noble/hashes/sha3.js"

interface IKeypair {
    pubKey: secp256k1.Bytes;
    privKey: secp256k1.Bytes
}

interface MetaAddresskey {
    spendPubKey: secp256k1.Bytes;
    viewPubKey: secp256k1.Bytes
}

type HexString = string;


class StealthMetaUtils {

    /**
     * @dev generate random keypairs for spending | viewing | ephemeral keys
     * @returns IKeypair = any keypair
     */
    public static generateKeyPairs(): IKeypair {
        const privKey = secp256k1.utils.randomSecretKey();
        const pubKey = secp256k1.getPublicKey(privKey);

        return {
            privKey,
            pubKey
        }
    }

    public static generateMetaAddress(spendPubkey: secp256k1.Bytes, viewPubkey: secp256k1.Bytes): Uint8Array {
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


    public generateStealthAddress(metaAddress: secp256k1.Bytes) {
        //         Generate a random 32-byte entropy ephemeral private key 
        const ephemPrivKey = secp256k1.utils.randomSecretKey()
        // Derive the ephemeral public key from 
        const ephemPubKey = secp256k1.getPublicKey(ephemPrivKey)
        const stealthMetaUtils = new StealthMetaUtils()
        // Parse the spending and viewing public keys, from the stealth meta-address.
        const { spendPubKey, viewPubKey } = (stealthMetaUtils.parseMetaAddresses(metaAddress)) as MetaAddresskey;
        // A shared secret is computed as 
        const sharedSecret = secp256k1.getSharedSecret(
            ephemPrivKey,
            viewPubKey,
            false
        )
        // The secret is hashed 
        const hashedSecret = keccak_256(sharedSecret.slice(1))
        // The view tag is extracted by taking the most significant byte 
        // Multiply the hashed shared secret with the generator point 
        const multipliedHashedSecret = secp256k1.getPublicKey(
            hashedSecret,
            false
        )
        // const viewTag = 
        // The recipient’s stealth public key is computed as 
        const stealthPubkey = this.addPublicKeys(
            stealthMetaUtils.toHex(spendPubKey),
            stealthMetaUtils.toHex(multipliedHashedSecret)
        )
        // The recipient’s stealth address 
        const stealthAddr = this.pubkeyToAddress(
            stealthPubkey
        )
        // The function returns the stealth address 
        // , the ephemeral public key 
        //  and the view tag 
        // return {

        // }
    }

    protected addPublicKeys(pubkey1: string, pubkey2: string): secp256k1.Bytes {
        const point1 = secp256k1.Point.fromHex(pubkey1)
        const point2 = secp256k1.Point.fromHex(pubkey2)
        console.log('pubkey1', pubkey1);
        return point1.add(point2).toBytes(false)
    }

    protected pubkeyToAddress(publicKey: secp256k1.Bytes) {
        console.log("publicKey", publicKey);
        
    }

    public checkStealthAddress() {

    }

    public generateStealthPrivateKey() {

    }

    protected toAddress() {

    }


}


const stealtAddrUtils = new StealthAddressUtils()
const viewKeys = StealthMetaUtils.generateKeyPairs()
const spendKeys = StealthMetaUtils.generateKeyPairs()
const metaAddr = StealthMetaUtils.generateMetaAddress(spendKeys.pubKey, viewKeys.pubKey) 
const stealthAddr = stealtAddrUtils.generateStealthAddress(metaAddr);