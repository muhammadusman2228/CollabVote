import dotenv from 'dotenv'
dotenv.config()

if(!process.env.MONGO_URI){
    throw new Error("Enter Mongo_URI first")
}
if(!process.env.PORT){
    throw new Error("Enter PORT first")
}

const config={
    MONGO_URI:process.env.MONGO_URI,
    PORT:process.env.PORT,
}

export default config