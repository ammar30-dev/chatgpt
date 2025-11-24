import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import connectDB from './configs/db.js'
import userRouter from './routes/userRouter.js'
import chatRouter from './routes/chatRoutes.js'
import messageRoutes from './routes/messageRoutes.js'
import creditRouter from './routes/creditsRoute.js'
import { stripeWebhook } from './controllers/WEBHOOKS.JS'


const app = express()

await connectDB()

// Stripe Webhooks
app.post('/api/stripe', express.raw({type: 'application/json'}),
stripeWebhook);

// Middleware
app.use(cors())
app.use(express.json())

//Routes
app.get('/', (req, res)=> res.send('Server is Live!'))
app.use('/api/user', userRouter)
app.use('/api/chat', chatRouter)
app.use('/api/message', messageRoutes)
app.use('/api/credit', creditRouter)

const PORT = process.env.PORT || 3000

app.listen(PORT, ()=>{
    console.log(`Server is runing on port ${PORT}`)
})