import * as secp256k1 from "@noble/secp256k1"

interface IKeypair {
    pubKey: secp256k1.Bytes;
    privKey: secp256k1.Bytes
}

interface MetaAddresskey {
    spendPubKey: secp256k1.Bytes;
    viewPubKey: secp256k1.Bytes
}

type HexString = `0x${string}`;

class StealthMetaUtils {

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

    public static toHex(bytes: secp256k1.Bytes): HexString {
        const strOfKey: HexString = `0x${Array.from(bytes)
        .map(b => b.toString(16).padStart(2, "0"))
        .join('')}`
        return strOfKey
    }

}


const stealthUtils = new StealthMetaUtils();
const spendKeys: IKeypair = StealthMetaUtils.generateKeyPairs()
const viewKeys: IKeypair = StealthMetaUtils.generateKeyPairs()
const metaAddress = StealthMetaUtils.generateMetaAddress(spendKeys.pubKey, viewKeys.pubKey)
const parseMeta = stealthUtils.parseMetaAddresses(metaAddress)

console.log(`parsed meta address spendkey`, StealthMetaUtils.toHex(parseMeta?.spendPubKey as secp256k1.Bytes));
// export {
//     StealthUtils
// }