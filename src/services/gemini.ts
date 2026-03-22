import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateResponse = async (prompt: string, history: { role: 'user' | 'model', parts: [{ text: string }] }[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: [...history, { role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "Eres un asistente experto en reclutamiento y selección de personal para empresas de alto nivel. Tu tono es profesional, ejecutivo, analítico y servicial. Ayudas a los reclutadores a redactar descripciones de puestos, analizar perfiles, preparar preguntas de entrevista y optimizar sus procesos de contratación mediante IA. Tus respuestas deben ser concisas pero profundas.",
      },
    });

    return response.text || "Lo siento, no pude generar una respuesta.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error;
  }
};
