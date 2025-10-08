import { createClient } from "redis";

const redisConnection = async() => {
    const redisClient = createClient({
      url: "redis://localhost:4000"
    })

    try {
        redisClient.on("error", () => console.log("redis connection failed"))
        redisClient.connect()
        
        console.log(`redis server connected`)
        return redisClient
    } catch (error) {
        console.log(`redis connection failed ${error}`)
    }

}

export { redisConnection }