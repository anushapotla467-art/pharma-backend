import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  address: { type: String, required: true, unique: true },
  role: { type: String, enum: ["Manufacturer", "Distributor", "Pharmacy"], required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("User", userSchema);
