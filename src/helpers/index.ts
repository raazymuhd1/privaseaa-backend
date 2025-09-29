import { Users } from "../models/users.model"
import { redisClient } from "../app"

const flushCachedData = async(dataStatus: string, oldData?: string, newData?: string) => {    
    const client = await redisClient;
    const oldCachedData = await client?.sRandMember(`user:${String(oldData)}`);

    if(!oldCachedData || dataStatus == "new") {
        console.log(`this data hasn't been cached yet`)
        const cachedNewData = await client?.sAdd(`user:${String(newData)}`, newData as string);
        console.log(`cachedNewData ${cachedNewData}`)
        return;
    }

    if(dataStatus == "update") {
        await client?.sRem(`user:${String(oldData)}`, oldData as string)
        await client?.sAdd(`user:${String(newData)}`, newData as string)
        console.log(`data cache updated`)
        return;
    } 
    
    if(dataStatus == "delete") {
        await client?.sRem(`user:${String(oldData)}`, oldData as string)
        console.log(`data cache deleted`)
        return
    }

}

export {  flushCachedData }