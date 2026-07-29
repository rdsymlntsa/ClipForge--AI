import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

export const connectDB = async () => {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not defined");

  await mongoose.connect(process.env.MONGODB_URI);

  console.log("Mongo db connected");
};
