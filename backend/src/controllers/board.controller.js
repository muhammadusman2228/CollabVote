import BoardService from '../services/board.service.js'

class BoardController{
static async createBoard(req,res){
   try{ const {title} = req.body
    

   const newBoard = await BoardService.createBoard(title)
    res.status(201).json({
        message:"The board is created",
newBoard
    })}
    catch(e){
        res.status(400).json({error:e.message})
    }
}


static async getBoard(req,res){
   try{ const {id} =req.params;
    const board = await BoardService.getBaord(id);
   return res.status(200).json({
        message :"the board is feteched",
        board
    })}catch(e){
     return   res.status(400).json({error:e.message})
    }
}

}
export default BoardController