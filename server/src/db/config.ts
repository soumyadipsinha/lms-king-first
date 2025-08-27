import mongoose from 'mongoose'
import { DB_NAME } from '../constants'

const connectDB = async():Promise<void> =>{
    try {
         const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI as string}/${DB_NAME}`)
         console.log('Mongo DB connected successfully at :', connectionInstance)
    } catch (error) {
        console.log('Error connecting to the database :', error)
    }

}

export default connectDB