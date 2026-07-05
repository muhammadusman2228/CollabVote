import mongoose, { mongo } from 'mongoose'

const BoardSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true
    },
    createdAt:{
        type:Date,
default:Date.now
    }
})

 const BoardModel = mongoose.model("Board",BoardSchema)
export default BoardModel