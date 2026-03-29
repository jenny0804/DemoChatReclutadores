import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateResponse = async (
  prompt: string, 
  history: any[], 
  pdfBase64?: string
) => {
  try {
    const userParts: any[] = [];
    
    if (pdfBase64) {
      userParts.push({
        inlineData: {
          mimeType: "application/pdf",
          data: pdfBase64
        }
      });
    }
    
    userParts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: [
        ...history,
        {
          role: "user",
          parts: userParts
        }
      ],
      config: {
        systemInstruction: "Todas tus respuestas deben de basarse en el PDF brindado. Si no encuentras la respuesta indica que: No se encuentra esa información en el pdf",
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
      tools: [
        {
          googleSearch: {}
        }
      ]
    });

    return response.text || "Lo siento, no pude generar una respuesta.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error;
  }
};

