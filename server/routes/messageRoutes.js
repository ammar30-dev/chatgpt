import express from 'express';
import { textMessageController, imageMessageController } from '../controllers/messageController.js';
import { protect } from '../middlewares/auth.js';


const messageRoutes = express.Router();


messageRoutes.post('/text', protect, textMessageController);
messageRoutes.post('/image', protect, imageMessageController);


export default messageRoutes;