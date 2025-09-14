import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import batchRoutes from "./routes/batchRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { errorHandler } from "./utils/errorHandler.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

app.use("/api/batches", batchRoutes);
app.use("/api/auth", authRoutes);
app.use(errorHandler);

app.listen(3001, () => console.log("Backend running on port 3001"));
