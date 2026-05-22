import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", apiKeyPresent: !!process.env.GEMINI_API_KEY });
  });

  // API Route: Analyze
  app.post("/api/analyze", async (req, res) => {
    const { decision, mode } = req.body;
    console.log(`[${new Date().toISOString()}] Incoming request:`, { mode, decisionLength: decision?.length });

    if (!decision) {
      console.error("[API] Missing decision field");
      return res.status(400).json({ error: "Decision prompt is required" });
    }

    try {
      if (!process.env.GEMINI_API_KEY) {
        console.error("[API] GEMINI_API_KEY is missing");
        throw new Error("GEMINI_API_KEY is not configured in the environment.");
      }

      console.log(`[API] Calling Gemini with model gemini-3-flash-preview...`);
      let responseSchema;
      let prompt;

      if (mode === 'pros-cons') {
        prompt = `Perform a pros and cons analysis for the following decision: "${decision}"`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            pros: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  point: { type: Type.STRING },
                  impact: { type: Type.STRING, description: "High, Medium, or Low" }
                }
              }
            },
            cons: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  point: { type: Type.STRING },
                  impact: { type: Type.STRING, description: "High, Medium, or Low" }
                }
              }
            }
          },
          required: ["title", "summary", "pros", "cons"]
        };
      } else if (mode === 'swot') {
        prompt = `Perform a SWOT analysis for the following decision: "${decision}"`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            threats: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["title", "summary", "strengths", "weaknesses", "opportunities", "threats"]
        };
      } else {
        // Comparison/General
        prompt = `Perform a comparison analysis or detailed breakdown for the following decision: "${decision}". If there are obvious options being compared, weigh them. If not, generate rich dynamic comparison categories. Ensure to Rate the viability/alignment of each category on a scale of 1 to 10, and also generate 3 to 5 key analytical comparison metrics with percentage scores (from 10 to 100) to showcase on a visual performance chart.`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            categories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  details: { type: Type.ARRAY, items: { type: Type.STRING } },
                  score: { type: Type.INTEGER, description: "A priority/favorability score from 1 to 10 for this category." },
                  ratingLabel: { type: Type.STRING, description: "Short assessment e.g. 'Strong', 'Moderate', 'Vulnerable'." }
                },
                required: ["name", "details", "score", "ratingLabel"]
              }
            },
            comparisonMetrics: {
              type: Type.ARRAY,
              description: "A list of 3 to 5 overarching comparison metrics showing viability/cost/satisfaction metrics.",
              items: {
                type: Type.OBJECT,
                properties: {
                  metricName: { type: Type.STRING, description: "e.g., 'Financial Viability', 'Time Efficiency', 'Risk Avoidance', 'Growth Potential'" },
                  score: { type: Type.INTEGER, description: "Critical score rating from 10 to 100 for this dimension." },
                  explanation: { type: Type.STRING, description: "Brief sentence explaining why this score was assigned." }
                },
                required: ["metricName", "score"]
              }
            },
            conclusion: { type: Type.STRING }
          },
          required: ["title", "summary", "categories", "conclusion"]
        };
      }

      let retryCount = 0;
      const MAX_RETRIES = 3;
      let response;

      while (retryCount <= MAX_RETRIES) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: responseSchema,
            },
          });
          break; // Success!
        } catch (err: any) {
          const isRetryable = err.status === 503 || err.message?.includes("503") || err.message?.includes("UNAVAILABLE");
          if (isRetryable && retryCount < MAX_RETRIES) {
            retryCount++;
            const delay = Math.pow(2, retryCount) * 1000;
            console.warn(`[API] Gemini 503 error. Retrying in ${delay}ms... (Attempt ${retryCount}/${MAX_RETRIES})`);
            await new Promise(resolve => setTimeout(resolve, delay));
          } else {
            throw err; // Not retryable or max retries reached
          }
        }
      }

      if (!response || !response.text) {
        throw new Error("Gemini returned an empty response.");
      }

      const result = JSON.parse(response.text);
      console.log(`[API] Successfully parsed Gemini response for mode ${mode}`);
      res.json(result);
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to analyze decision. " + (error.message || "") });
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

  console.log(`[Server] Starting listener on port ${PORT}...`);
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
