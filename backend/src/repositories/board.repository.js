import boardModel from '../models/board.model.js'


class BoardRepository{
    static async createBoard(title){
       return boardModel.create({title})
    }
    static async findBoardByid(boardId){
  return boardModel.findById(boardId)
    }
}
export default BoardRepository