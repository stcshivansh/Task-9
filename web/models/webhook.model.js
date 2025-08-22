import mongoose from "mongoose";

const webhhookModel = new mongoose.Schema(
  {
    topic: { 
      type: String, 
      required: true 
    },
    shop: { 
      type: String, 
      required: true 
    },
    payload: { 
      type: Object 
    },
    webhookId:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "WebhookId"
    } 
  },
  { timestamps: true }
);

export default mongoose.model("WebhookSchema", webhhookModel);
