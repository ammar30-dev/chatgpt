import User from "../models/User.js";
import jwt from 'jsonwebtoken'
import bcrypt from "bcryptjs";
import Chat from "../models/Chat.js";


// Generate JWT
const generateToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET, {
        expiresIn: '30d'
    })
}

//Api to register user
export const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const userExists = await User.findOne({email})

        if(userExists){
            return res.json({success: false, message: "User already exists"})
        }

        const user = await User.create({name, email, password})

        const token = generateToken(user._id)
        res.json({success: true, token})
    } catch (error) {
        return res.json({success: false, message: error.message })
    }
}

// Api to user login
export const loginUser = async (req, res) =>  {
    const {email, password} = req.body;
    try {
        const user = await User.findOne({email})
        if(user) {
            const isMatch = await bcrypt.compare(password, user.password)
            if(isMatch){
                const token = generateToken(user._id);
                return res.json({success: true, token})
            }
        }
        return res.json({success: false, message: "Invalid email and password"})
    } catch (error) {
        return res.json({success: false, message: error.message })
    }
}

//Api get user data
export const getUser = async (req, res) =>  {
    try {
        const user = req.user;
        return res.json({success: true, user})
    } catch (error) {
        return res.json({success: false, message: error.message})
    }
}

// Api to get Published Images
export const getPublishedImages = async (req, res) => {
    try {
        const publishedImageMessages = await Chat.aggregate([
            { $unwind: "$messages" },
            { $match: { "messages.isPublished": true, "messages.isImage": true } },
            { $project: { _id: 0, imageUrl: "$messages.content", userName: "$userName" } }
        ])

        res.json({ success: true, images: publishedImageMessages.reverse()});
        
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}