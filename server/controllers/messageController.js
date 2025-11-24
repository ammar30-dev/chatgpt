import axios from 'axios'
import Chat from '../models/Chat.js'
import User from '../models/User.js'
import imagekit from '../configs/imageKit.js'
import openai from '../configs/openai.js'

//Text-baes Ai chat Message controller
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user._id

        //check user credits
        if (req.user.credits < 1) {
            return res.json({success: false, message: "Not enough credits"})
        }

        const {chatId, prompt} = req.body

        const chat = await Chat.findOne({userId, _id: chatId})
        chat.messages.push({role: "user", content: prompt, timestamp: Date.now(),
        isImage: false})

        const { choices } = await openai.chat.completions.create({
            model: "gemini-2.0-flash",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        const reply = {...choices[0].message, timestamp: Date.now(), isImage: false}
        res.json({success: true, reply})

        chat.messages.push(reply)
        await chat.save()
        await User.updateOne({_id: userId}, {$inc: {credits: -1}})

    } catch (error) {
        res.json({success: false, message: error.message})
        
    }
}


// // //Image-baes Ai chat Message controller
// export const imageMessageController = async (req, res) => {
//   try {
//     const userId = req.user._id;

//     // Check user credits
//     if (req.user.credits < 2) {
//       return res.json({ success: false, message: "Not enough credits" });
//     }

//     const { prompt, chatId, isPublished } = req.body;

//     // Find the chat
//     const chat = await Chat.findOne({ userId, _id: chatId });

//     // Push user message to chat
//     chat.messages.push({
//       role: "user",
//       content: prompt,
//       timestamp: Date.now(),
//       isImage: false,
//     });

//     // Encode prompt
//     const encodedPrompt = encodeURIComponent(prompt);

//     // ✅ Correct ImageKit AI Generation URL
//     const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/chatgpt/${Date.now()}.png?tr=w-800, h-800`;


//     // Fetch the generated image
//     const aiImageResponse = await axios.get(generatedImageUrl, {
//       responseType: "arraybuffer",
//       headers: {
//         Authorization:
//           "Basic " +
//           Buffer.from(
//             process.env.IMAGEKIT_PRIVATE_KEY + ":"
//           ).toString("base64"),
//       },
//     });

//     // Convert image data to base64
//     const base64Image = `data:image/png;base64,${Buffer.from(
//       aiImageResponse.data,
//       "binary"
//     ).toString("base64")}`;

//     // Upload to imageKit Media Storage
//     const uploadResponse = await imagekit.upload({
//       file: base64Image,
//       fileName: `${Date.now()}.png`,
//       folder: "Chatgpt",
//     });

//     const reply = {
//       role: "assistant",
//       content: uploadResponse.url,
//       timestamp: Date.now(),
//       isImage: true,
//       isPublished,
//     };

//     res.json({ success: true, reply });

//     chat.messages.push(reply);
//     await chat.save();
//     await User.updateOne({ _id: userId }, { $inc: { credits: -2 } });
//   } catch (error) {
//     res.json({ success: false, message: error.message });
//   }
// };



export const imageMessageController = async (req, res) => {
  try {
    const userId = req.user._id;

    // Check user credits
    if (req.user.credits < 2) {
      return res.json({ success: false, message: "Not enough credits" });
    }

    const { prompt, chatId, isPublished } = req.body;

    // Find the chat
    const chat = await Chat.findOne({ userId, _id: chatId });

    // ✅ Handle missing chat
    if (!chat) {
      return res.json({ success: false, message: "Chat not found for this user" });
    }

    // Push user message
    chat.messages.push({
      role: "user",
      content: prompt,
      timestamp: Date.now(),
      isImage: false,
    });

    const encodedPrompt = encodeURIComponent(prompt);

    const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/chatgpt/${Date.now()}.png?tr=w-800,h-800`;

    const aiImageResponse = await axios.get(generatedImageUrl, {
      responseType: "arraybuffer",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(process.env.IMAGEKIT_PRIVATE_KEY + ":").toString("base64"),
      },
    });

    const base64Image = `data:image/png;base64,${Buffer.from(
      aiImageResponse.data,
      "binary"
    ).toString("base64")}`;

    const uploadResponse = await imagekit.upload({
      file: base64Image,
      fileName: `${Date.now()}.png`,
      folder: "Chatgpt",
    });

    const reply = {
      role: "assistant",
      content: uploadResponse.url,
      timestamp: Date.now(),
      isImage: true,
      isPublished,
    };

    chat.messages.push(reply);
    await chat.save();

    // Deduct credits
    await User.updateOne({ _id: userId }, { $inc: { credits: -2 } });

    res.json({ success: true, reply });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
