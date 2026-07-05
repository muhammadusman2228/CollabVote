
import CardService from '../services/card.service.js'

export default function socketInit(io){
    io.on("connection",socket=>{
        console.log(`User is connected with ${socket.id}`)

        socket.on("join-board",async({boardId})=>{
            socket.join(boardId)
            console.log(`User ${socket.id} joined room: ${boardId}`)
            try{
                const cards=await CardService.getBoardCards(boardId)
                socket.emit('initial-cards',cards)

            }
            catch(e){
                socket.emit("error",{message:"Failed to fetch cards"})
            }
        })
    

    socket.on('card-create',async({boardId,columnId,content,authorName})=>{
        try {
            const newCard = await CardService.createCard({boardId,columnId,content,authorName})
            io.to(boardId).emit('card-created',newCard)
        } catch (error) {
            socket.emit('error',{message:error.message})
        }
    })

    socket.on('card-update',async({boardId,cardId,content})=>{
        try{
            const updatedCard = await CardService.updateCardContent(cardId,content)
            io.to(boardId).emit("card-updated",updatedCard)

        }
        catch(e){
            socket.emit("error",{message:e.message})
        }
    })
    socket.on('card-move',async({boardId,cardId,columnId,position})=>{
        try {
            const movedCard = await CardService.moveCard(cardId,columnId,position)
            socket.to(boardId).emit('card-moved',movedCard)
        } catch (error) {
            socket.emit("error",{message:error.message})
        }
    })
    
    // 4. Card Deleted
    socket.on('card-delete', async ({ boardId, cardId }) => {
        try {
            await CardService.deleteCard(cardId)
            io.to(boardId).emit('card-deleted', { cardId })
        } catch (error) {
            socket.emit('error', { message: error.message })
        }
    })

    // 5. Card Voted
    socket.on('card-vote',async({boardId,cardId,voterId})=>{
        try {
            const updatedCard = await CardService.toggleVote(cardId,voterId)
            io.to(boardId).emit("card-voted",updatedCard) // Fixed: emit 'card-voted' to everyone in room
        } catch (error) {
            socket.emit("error",{message:error.message})
        }
    })
    
    socket.on('disconnect',()=>{
        console.log(`User disconneted :${socket.id}`)
    })
})}