import server from './src/app.js'
import db from './src/db/connect.db.js'
import http from 'node:http'
import config from './src/config/config.js'
import {Server} from 'socket.io'
import socketController from './src/socket/socket.controller.js'

const httpServer = http.createServer(server)
const io = new  Server(httpServer,{
    cors:{origin:"*",
    methods:['GET',"POST"]}
})

async function connetdb() {
    await db()
}

await connetdb()
socketController(io)
httpServer.listen(config.PORT || 3000 , ()=>{
    console.log(`The Server is listening at http://localhost:${config.PORT}`)
})