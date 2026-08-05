import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { connectDB, closeDB } from "./config/db";
import courseRoutes from "./routes/course.routes";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
}));
app.use(express.json());

app.use("/api/courses", courseRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/*", (_req, res) => {
  res.status(404).json({ success: false, error: "API endpoint not found" });
});

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});

async function start() {
  try {
    await connectDB();
    console.log("Connected to database");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

process.on("SIGTERM", async () => {
  await closeDB();
  process.exit(0);
});

start();
