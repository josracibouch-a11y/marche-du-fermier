import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 4010;

  // Set payload body limits to receive base64 scanned receipt pictures
  app.use(express.json({ limit: "25mb" }));

  // Shared Gemini client utility
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Receipt & Invoice OCR Parser proxy endpoint
  app.post("/api/receipts/parse", async (req: express.Request, res: express.Response) => {
    try {
      const { image, text, fileName } = req.body;
      
      let contents: any[] = [];
      const systemInstruction = 
        "You are an expert receipt OCR analyzer for 'Le Marché du Fermier' in Rouyn-Noranda. " +
        "Extract vendor, date, total cost, and item details. Match crops or items accurately. " +
        "Output dates in YYYY-MM-DD format.";

      if (image) {
        // Extract original mime type or default to image/png
        const mimeType = image.includes("image/jpeg") ? "image/jpeg" : "image/png";
        const base64Data = image.split(",")[1] || image;
        contents.push({
          inlineData: {
            mimeType,
            data: base64Data
          }
        });
      }

      const userPrompt = text ? 
        `Extract invoice details from this text and structured layout:\n\n${text}\n\nFileName: ${fileName || 'upload.png'}` : 
        `Perform OCR on this receipt image to extract the invoice details.`;

      contents.push({ text: userPrompt });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              vendor: { type: Type.STRING, description: "Name of the wholesale supplier, fruit farm or seller" },
              date: { type: Type.STRING, description: "Date of invoice/delivery in YYYY-MM-DD format" },
              totalCost: { type: Type.NUMBER, description: "Sum total calculated for the items purchased" },
              notes: { type: Type.STRING, description: "Short comment or quality assessment from the receipt text" },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Name of the product/fruit/crop (e.g. Bleuets Sauvages, Fraises, etc.)" },
                    quantity: { type: Type.INTEGER, description: "Quantity or count of baskets/units purchased" },
                    costPrice: { type: Type.NUMBER, description: "Unit cost or supply price paid" },
                    unit: { type: Type.STRING, description: "Packaging, list measurement unit like 'panier de 300g', 'lb', 'botte', etc." }
                  },
                  required: ["name", "quantity", "costPrice"]
                },
                description: "List of items or crops extracted from the supplier delivery"
              }
            },
            required: ["vendor", "date", "totalCost", "items"]
          }
        }
      });

      const parsedJSON = JSON.parse(response.text || "{}");
      res.json({ success: true, data: parsedJSON });
    } catch (error: any) {
      console.error("Receipt parsing error:", error);
      res.status(500).json({ success: false, error: error?.message || "Internal receipt parser error" });
    }
  });

  // Vite middleware in dev; static file serving in production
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
