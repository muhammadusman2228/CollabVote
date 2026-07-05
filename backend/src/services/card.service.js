
import CardRepository from '../repositories/card.repository.js'

class CardService{
    static async createCard(cardData){
       const {boardId,columnId,content,authorName} =cardData

       if(!content || content.trim()===''){
        throw new Error("Card cannot be empty")
       }

       const existingCards = await CardRepository.getCardsByBoardId(boardId)
       
       const columnCards = existingCards.filter(card => card.columnId===columnId)

       let nextPosition=0;
       if(columnCards.length>0){
       const positions = columnCards.map(card => card.position);
      nextPosition = Math.max(...positions) + 1;


    }



    return await CardRepository.createCard({
        boardId,
        columnId,
        content:content.trim(),
        authorName :authorName || 'Anonymous',
        position:nextPosition

    })}

    static async getBoardCards(boardId){
        return await CardRepository.getCardsByBoardId(boardId)
    }

    static async updateCardContent(cardId,content){

if(!content || content.trim()===''){
    throw new Error ("Card content cannot be empty")
}

    return await CardRepository.updateCardContent(cardId,content.trim())

}


static async deleteCard(cardId){
    return CardRepository.deleteCard(cardId)
}

static async moveCard(cardId,columnId,position){
    return await CardRepository.updateCardPositon(cardId,columnId,position)
}

// toggle vote
static async toggleVote(cardId,voterId){
    if(!voterId){
        throw new Error("Voter Id is required")
    }
    const card = await CardRepository.getCardById(cardId)
    if(!card){
        throw new Error("Not card found!!")
    }
    const hasVoted = card.votedBy.includes(voterId)
    if(hasVoted)
    {
        return await CardRepository.removeVote(cardId,voterId)
    }
    else{
        return await CardRepository.addVote(cardId,voterId)
    }
}
       }

       export  default CardService
