import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // MiniMax Proxy Route
  app.post("/api/ai/generate", async (req, res) => {
    const { prompt, systemInstruction } = req.body;
    const apiKey = process.env.MINIMAX_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "MINIMAX_API_KEY is not configured." });
    }

    try {
      const response = await axios.post(
        "https://api.minimax.chat/v1/chat/completions",
        {
          model: "MiniMax-M2.5",
          messages: [
            { role: "system", content: systemInstruction || "You are a helpful assistant." },
            { role: "user", content: prompt }
          ]
        },
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          }
        }
      );

      let result = response.data.choices[0].message.content;
      
      // Clean up markdown if present
      if (result.includes("```json")) {
        result = result.split("```json")[1].split("```")[0].trim();
      } else if (result.includes("```")) {
        result = result.split("```")[1].split("```")[0].trim();
      }

      try {
        res.json(JSON.parse(result));
      } catch (parseError) {
        // Fallback: Try to extract JSON using regex if direct parse fails
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            res.json(JSON.parse(jsonMatch[0]));
          } catch (secondParseError) {
            console.error("Second JSON Parse Error:", jsonMatch[0]);
            res.status(500).json({ error: "Invalid JSON response from AI after extraction." });
          }
        } else {
          console.error("JSON Parse Error (No match found):", result);
          res.status(500).json({ error: "Invalid JSON response from AI." });
        }
      }
    } catch (error: any) {
      console.error("MiniMax API Error:", error.response?.data || error.message);
      res.status(500).json({ error: `AI generation failed: ${error.message}` });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
