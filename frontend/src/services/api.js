import axios from 'axios'
const api=axios.create({
    baseURL:"http://localhost:3000/api"
})

export const boardService = {
    createBoard:async(title)=>{
        const response =await api.post('/board',{title})
        return response.data.newBoard
    },
    getBoard:async(boardId)=>{
        const response = await api.get(`/board/${boardId}`)
        return response.data.board

    }
}