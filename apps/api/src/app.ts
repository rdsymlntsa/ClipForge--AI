import express from "express";
import cors from "cors";
import CookieParser from "cookie-parser";
import authRoutes from "../src/routes/authRoutes.js";
import videoRoutes from "../src/routes/videoRoutes.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(CookieParser());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);

app.get("/", (req, res) => {
  res.status(200).json({ message: "Hello from ClipForge-AI" });
});

export default app;
