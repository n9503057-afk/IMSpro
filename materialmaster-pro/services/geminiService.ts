
import { GoogleGenAI, Type } from "@google/genai";
import { AIRecommendation, Category, MaterialType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMaterialClassification = async (name: string, description: string): Promise<AIRecommendation | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Suggest HSN code, Category, and Material Type for the following item: "${name}". Context: ${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hsnCode: { type: Type.STRING },
            category: { 
              type: Type.STRING, 
              enum: [Category.RAW_MATERIAL, Category.FINISHED_GOODS, Category.CONSUMABLES] 
            },
            type: { 
              type: Type.STRING, 
              enum: [MaterialType.SCRAP_TYRES, MaterialType.RECYCLED_RUBBER, MaterialType.MESH_PRODUCTS] 
            },
            justification: { type: Type.STRING }
          },
          required: ["hsnCode", "category", "type", "justification"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as AIRecommendation;
  } catch (error) {
    console.error("AI Classification failed:", error);
    return null;
  }
};
