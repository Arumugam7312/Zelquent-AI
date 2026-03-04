import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.post("/api/chat", async (req, res) => {
    const { messages } = req.body;
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey || apiKey.trim() === "") {
      return res.status(400).json({ 
        error: "OPENROUTER_API_KEY is missing. Please add it to your environment secrets." 
      });
    }

    // List of the most reliable free models to try
    const fallbackModels = [
      "google/gemini-flash-1.5:free",
      "meta-llama/llama-3.1-8b-instruct:free",
      "qwen/qwen-2-7b-instruct:free",
    ];

    let lastError = null;

    for (const model of fallbackModels) {
      try {
        console.log(`Attempting chat with model: ${model}`);
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
            "X-Title": "Zelquent AI",
          },
          body: JSON.stringify({
            model,
            messages,
          }),
        });

        const data = await response.json();
        
        if (response.ok) {
          console.log(`Success with model: ${model}`);
          return res.json(data);
        }

        // If it's a "No endpoints found" error or 429 (rate limit), try the next model
        const errorMsg = data.error?.message || "";
        if (
          errorMsg.includes("No endpoints found") || 
          response.status === 404 || 
          response.status === 503 || 
          response.status === 429 ||
          data.error?.code === 429
        ) {
          lastError = data.error;
          continue;
        }

        // For other errors (like auth), return immediately
        return res.status(response.status).json({ error: data.error || "OpenRouter API error" });

      } catch (error: any) {
        console.error(`Connection error with model ${model}:`, error.message);
        lastError = { message: error.message };
        continue;
      }
    }

    // If all models fail
    res.status(500).json({ 
      error: lastError || { message: "All fallback models failed. OpenRouter free tier might be down." } 
    });
  });

  app.post("/api/analyze", async (req, res) => {
    const { image } = req.body; // base64 image
    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "HUGGINGFACE_API_KEY is not configured" });
    }

    try {
      // Using Salesforce BLIP model for image captioning
      const response = await fetch(
        "https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-large",
        {
          headers: { Authorization: `Bearer ${apiKey}` },
          method: "POST",
          body: Buffer.from(image.split(",")[1], "base64"),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`HuggingFace API Error (${response.status}):`, errorText);
        return res.status(response.status).json({ 
          error: `HuggingFace API returned ${response.status}. The model might be loading or offline.` 
        });
      }

      const result = await response.json();
      res.json(result);
    } catch (error: any) {
      console.error("HuggingFace Connection Error:", error);
      res.status(500).json({ error: "Failed to connect to image analysis service." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
