import mongoose from 'mongoose'


const cardSchema = new mongoose.Schema({
    boardId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Board",
        required:true
    },
    columnId:{
        type:String,
        required:true,
        enum:['well','improve','action']
    },
    content:{
        type:String,
        required:true,
        trim:true
    },
    votedBy:{
        type:[String],
        default:[]
    },
    authorName:{
        type:String,
        default:'Anonymous'
    },
    position:{
        type:Number,
        required:true
    },
    createdAt:{
        type:Date,
        default:Date.now,
    }
},{
    toJSON:{virtuals:true},
    toObject:{virtuals:true}
})

const cardModel = mongoose.model("Card",cardSchema)
export default cardModel