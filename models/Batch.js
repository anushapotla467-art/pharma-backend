import mongoose from "mongoose";

const batchSchema = new mongoose.Schema({
  batchId: { type: String, required: true, unique: true },
  drugName: String,
  manufacturer: String,
  manufactureDate: Number,
  cid: String,
  holder: String,
  status: String,
  history: [
    {
      role: String,
      entity: String,
      timestamp: Date
    }
  ]
});

export default mongoose.model("Batch", batchSchema);
