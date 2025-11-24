import Chat from '../models/Chat.js'

// Api controller for creating a new chat

export const createChat = async (req, res) => {
    try {
        const userId = req.user._id

        const chatData = {
            userId,
            messages: [],
            name: "New chat",
            userName: req.user.name
        }

        await Chat.create(chatData)
        res.json({success: true, messages: "Chat created"})
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

//Api controller for geting all chat
export const getChat = async (req, res) => {
    try {
        const userId = req.user._id
        const chats = await Chat.find({userId}).sort({ updatedAt: -1})

        res.json({success: true, chats})
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

//Api controller for deleting a user
export const deleteChat = async (req, res) => {
    try {
        const userId = req.user._id
        const {chatId} = req.body
        await Chat.deleteOne({_id: chatId, userId})
        res.json({success: true, message: "Chat Deleted"})
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}