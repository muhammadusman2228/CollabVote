


import {Router} from 'express'
import BoardController from '../controllers/board.controller.js';


const route =Router()




route.post('/',BoardController.createBoard)
route.get('/:id',BoardController.getBoard)


export default route