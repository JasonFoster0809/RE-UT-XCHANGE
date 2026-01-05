import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env.GEMINI_API_KEY;

export const generatePostDescription = async (title: string, category: string, specs: string): Promise<{ description: string; tags: string[] }> => {
  if (!apiKey) {
    throw new Error("AI Service not configured");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    Create a compelling and professional sales description for a student marketplace item.
    
    Item: ${title}
    Category: ${category}
    Specifications/Details: ${specs}
    
    Output JSON format only:
    {
      "description": "The markdown formatted description (max 200 words)",
      "tags": ["array", "of", "5", "relevant", "tags"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-latest',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) return { description: "", tags: [] };
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Generation failed:", error);
    throw error;
  }
};
