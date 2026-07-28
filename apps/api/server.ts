import app from "../api/app";

import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "../api/config/db";
const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error(err);
  }
};

startServer();
