import BoardRepository from '../repositories/board.repository.js'

class BoardService{
    static async createBoard(title){
        if(!title || title.trim()===''){
            throw new Error("Title is required")
        }
        return await BoardRepository.createBoard(title.trim())
    }
    static async getBaord(boardId){
        const board = await BoardRepository.findBoardByid(boardId)
        if(!board){
            throw new Error("Board not found")
        }
        return board
    }
}

export default BoardService