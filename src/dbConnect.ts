import mongoose from "mongoose";

export const dbConnect = async() => {
     const connectionString = process.env.DATABASE_URL
     
     try {
        const conn = await mongoose.connect(connectionString as string)
        console.log(`db connected`)
     } catch (error) {
        console.log(`db connection failed`)
     }
}