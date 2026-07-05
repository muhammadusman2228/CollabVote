import express from 'express'
import boardRoutes from './routes/board.routes.js'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

const app =express()
app.use(cors({
    
}))
app.use(morgan("dev"))
app.use(helmet())
app.use(express.json())
app.use('/api/board',boardRoutes)
app.get('/',(req,res)=>{
    res.send(`<h1>hello world</h1>`)
})
export default app
