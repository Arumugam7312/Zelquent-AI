import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import Groq from "groq-sdk";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json({ limit: "10mb" }));

// ==============================
// GROQ CLIENT
// ==============================

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// ==============================
// AI CHAT ENDPOINT
// ==============================

app.post("/api/chat", async (req, res) => {

  try {

    const { messages } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "GROQ_API_KEY missing in .env"
      });
    }

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: "Invalid messages format"
      });
    }

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: messages,
      temperature: 0.7
    });

    const text = completion.choices?.[0]?.message?.content || "No response";

    res.json({
      choices: [
        {
          message: {
            role: "assistant",
            content: text
          }
        }
      ]
    });

  } catch (error) {

    console.error("Groq API Error:", error);

    res.status(500).json({
      error: "Groq AI failed to generate response"
    });

  }

});

// ==============================
// IMAGE ANALYSIS (HUGGINGFACE)
// ==============================

app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;

    const apiKey = process.env.HUGGINGFACE_API_KEY;

    const response = await fetch(
      "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: prompt
        })
      }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error("HF error:", text);
      return res.status(500).json({ error: "Image generation failed" });
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    res.setHeader("Content-Type", "image/png");
    res.send(buffer);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Image generation error" });
  }
});

// ==============================
// VITE DEV SERVER
// ==============================

async function startServer() {

  if (process.env.NODE_ENV !== "production") {

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });

    app.use(vite.middlewares);

  } else {

    app.use(express.static(path.join(__dirname, "dist")));

    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });

  }

  app.listen(PORT , () => {

    console.log(`🚀 Server running on http://localhost:${PORT}`);

  });

}

startServer();