import mongoose from "mongoose";

const webhhookIdModel = new mongoose.Schema(
  {
    topic: { 
        type: String, 
        required: true 
    },
    id: { 
        type: String, 
        required: true  
    }, 
    callbackUrl:{
        type: String, 
        required: true  
    }
  },
  { timestamps: true }
);

export default mongoose.model("WebhookId", webhhookIdModel);
