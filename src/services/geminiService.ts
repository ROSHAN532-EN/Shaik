import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const extractTicketInfo = async (url: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract movie ticket details from this URL: ${url}. 
      If you cannot access the real-time data, provide a structured JSON with empty values but try to infer movie name if it's in the URL or common patterns.`,
      config: {
        tools: [{ urlContext: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            movie_name: { type: Type.STRING },
            theatre: { type: Type.STRING },
            show_time: { type: Type.STRING },
            seats: { type: Type.NUMBER },
            seat_numbers: { type: Type.STRING },
            price: { type: Type.STRING },
            city: { type: Type.STRING }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini extraction error:", error);
    return null;
  }
};
