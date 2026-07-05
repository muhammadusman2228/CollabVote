import mongoose from 'mongoose'

import config from '../config/config.js'

export default async function connectDb(){
    try{
        await mongoose.connect(config.MONGO_URI)
        console.log("Database is connected")
    }
    catch{
        console.log("There is some kind of error for connecting with database")
    }
}


