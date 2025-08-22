import mongoose from 'mongoose'

console.log("Uri is ",process.env.MONGO_URI)
export const mongooseConnect = async()=>{
    mongoose.connect(process.env.MONGO_URI).then(() => console.log("MongoDB connected"))
    .catch(err => console.error("MongoDB connection error:", err));
}