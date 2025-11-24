import { GoogleGenAI, Type } from "@google/genai";
import { Band } from "../types";

// This will use the key if available in environment, otherwise it might fail gracefully or need mocking for demo.
// In a real environment, this process.env.API_KEY is injected by the bundler/environment.
const apiKey = process.env.API_KEY || ''; 

const ai = new GoogleGenAI({ apiKey });

export const generatePatternFromPrompt = async (prompt: string): Promise<Band[] | null> => {
  if (!apiKey) {
    console.warn("No API Key found for Gemini Service");
    // Returning a mock response for demonstration if no key is present, 
    // to prevent the app from crashing in a pure frontend preview without env vars.
    return [
      { id: 'm1', color: '#1e3a8a', rows: 12 },
      { id: 'm2', color: '#3b82f6', rows: 8 },
      { id: 'm3', color: '#93c5fd', rows: 4 },
      { id: 'm4', color: '#ffffff', rows: 2 },
    ];
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a knitting stripe pattern based on this theme: "${prompt}". 
      Return a list of bands with hex colors and row counts. 
      Total rows should be roughly between 60 and 100.
      Keep it visually pleasing.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              color: { type: Type.STRING, description: "Hex color code" },
              rows: { type: Type.INTEGER, description: "Number of rows for this band" }
            },
            required: ["color", "rows"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;

    const rawData = JSON.parse(text);
    
    // Map to our Band interface
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return rawData.map((item: any, index: number) => ({
      id: `gen-${Date.now()}-${index}`,
      color: item.color,
      rows: item.rows
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
