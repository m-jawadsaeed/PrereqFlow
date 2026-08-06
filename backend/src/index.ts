import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { connectDB, closeDB, isDBConnected } from "./config/db";
import courseRoutes from "./routes/course.routes";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
}));
app.use(express.json());

app.use("/api/courses", courseRoutes);

app.get("/api/health", async (_req, res) => {
  const dbOk = await isDBConnected();
  res.status(dbOk ? 200 : 503).json({ status: dbOk ? "ok" : "db_unavailable" });
});

app.use("/api/*", (_req, res) => {
  res.status(404).json({ success: false, error: "API endpoint not found" });
});

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});

async function connectWithRetry(retries = 5, delay = 3000): Promise<void> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await connectDB();
      console.log("Connected to database");
      return;
    } catch (error) {
      console.error(`Database connection attempt ${attempt}/${retries} failed:`, error);
      if (attempt < retries) {
        console.log(`Retrying in ${delay / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  console.warn("Could not connect to database at startup. Server will run without DB and retry on requests.");
}

async function start() {
  await connectWithRetry();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

async function shutdown() {
  await closeDB();
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

start();
