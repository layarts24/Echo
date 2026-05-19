import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini client
let genAI: GoogleGenAI | null = null;
function getGenAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set in environment variables.");
    }
    genAI = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return genAI;
}

// API Routes
app.post("/api/summarize", async (req, res) => {
  try {
    const { transcription } = req.body;
    if (!transcription) {
      return res.status(400).json({ error: "Transcription is required" });
    }

    const ai = getGenAI();

    const prompt = `
      You are "Echo", a high-performance voice processing assistant. 
      Analyze the following transcription and extract structured insights.
      Format the response as a JSON object with:
      - title: A concise, catchy title for the note.
      - category: One of "Projetos", "Ideias de Negócio", "Estilo de Vida", "Educação", or "Outros".
      - action_points: A list of 3 specific, actionable points derived from the text.

      Transcription: "${transcription}"
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const responseText = response.text || "";
    const insights = JSON.parse(responseText);

    res.json(insights);
  } catch (error) {
    console.error("AI Error:", error);
    res.status(500).json({ error: "Failed to generate insights" });
  }
});

async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Echo Server running on http://localhost:${PORT}`);
  });
}

setupServer();
