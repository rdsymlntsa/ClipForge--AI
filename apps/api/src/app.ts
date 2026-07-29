import express from "express";
import cors from "cors";
import CookieParser from "cookie-parser";
import authRoutes from "../src/routes/authRoutes";

const app = express();

app.use(express.json());
app.use(CookieParser());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.status(200).json({ message: "Hello from ClipForge-AI" });
});

export default app;
