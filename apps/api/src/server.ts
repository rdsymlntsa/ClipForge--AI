import app from "./app.js";

import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "../src/config/db.js";
const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error(err);
  }
};

startServer();
