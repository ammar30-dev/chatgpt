import mongoose from "mongoose";

// Function to connect to the mongodb Database
const connectDB = async () => {
    try {
        mongoose.connection.on('connected', ()=> console.log('Database Connected'));
        await mongoose.connect(`${process.env.MONGO_URI}`)
    } catch (error) {
        console.log(error);
    }
}

export default connectDB;