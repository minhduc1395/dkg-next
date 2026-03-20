import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.NEXT_PUBLIC_API_KEY || '';

// Initialize only if key exists to avoid runtime crashes on init, though we check before calling.
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateChatResponse = async (userMessage: string): Promise<string> => {
  if (!ai) {
    return "I'm sorry, but I'm not connected to the AI service at the moment. Please check your API configuration.";
  }

  try {
    const model = ai.models;
    const response = await model.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction: "You are the AI assistant for DKG, a creative entertainment and event management company. Your tone is professional, energetic, and inspiring. Answer questions about DKG's services, upcoming events (fictionalize if needed based on standard concert types), and company values. Keep responses concise.",
      }
    });
    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Something went wrong. Please try again later.";
  }
};
