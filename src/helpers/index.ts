import { Users } from "../models/users.model"
import { redisClient } from "../app"

const flushCachedData = async(dataStatus: string, oldData?: string, newData?: string) => {    
    const client = await redisClient;
    const currentCachedData = String(oldData);
    const newDataCache = String(newData);
    const oldCachedData = currentCachedData != "" ? await client?.sRandMember(`user:${currentCachedData}`) : null;

    try {
        if(oldCachedData != null) {
            await client?.sRem(`user:${currentCachedData}`, currentCachedData)
            console.log(`removed old cached data `)
            // return;
        }

        if(dataStatus == "new") {
            console.log(`this data hasn't been cached yet`)
            const cachedNewData = await client?.sAdd(`user:${newDataCache}`, newDataCache);
            console.log(`cachedNewData ${cachedNewData}`)
            return;
        } 
    
        if(dataStatus == "update") {
            // const removedCached = await client?.sRem(`user:${currentCachedData}`, currentCachedData)
            // console.log(`removed cached ${removedCached}`)

            const updatedCache = await client?.sAdd(`user:${newDataCache}`, newDataCache)
            console.log(`data cache updated ${updatedCache}`)
            return;
        } 
        
        if(dataStatus == "delete") {
            await client?.sRem(`user:${currentCachedData}`, currentCachedData)
            console.log(`data cache deleted`)
            return
        }
        
    } catch (error) {
        console.log(`cached error ${error}`)
        return;
    }


}

export {  flushCachedData }