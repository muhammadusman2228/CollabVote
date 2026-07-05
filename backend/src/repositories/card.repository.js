import cardModel from "../models/card.model.js";

class CardRepository {
  static async createCard(card) {
    return await cardModel.create(card);
  }

  static async getCardsByBoardId(boardId) {
    return await cardModel.find({ boardId }).sort({ position: 1 });
  }
  static async updateCardContent(cardId, content) {
    return await cardModel.findByIdAndUpdate(cardId, { content }, { new: true });
  }


  static async deleteCard(cardId){
    return await cardModel.findByIdAndDelete(cardId)
  }


  static async updateCardPositon(cardId,columnId,position){
   return await cardModel.findByIdAndUpdate(
    cardId,
    {columnId,position},
    {new:true}
   )
  }

static async getCardById(cardId){
  return await cardModel.findById(cardId)
}
  static async addVote(cardId,voterId){
    return await cardModel.findByIdAndUpdate(
        cardId,
        {
            $addToSet:{votedBy:voterId}
        },
        {new:true}
    )
  }
  static async removeVote(cardId,voterId){
      return cardModel.findByIdAndUpdate(
        cardId,
        {
          $pull : {votedBy:voterId}
        },{
          new:true
        }
      )
  }
}
export default CardRepository