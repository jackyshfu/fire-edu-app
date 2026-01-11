
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function getPersonalizedSafetyTip(score: number, level: number) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `User just reached level ${level} with a score of ${score} in a Fire Safety Match-3 game. 
                 Give a very short (max 2 sentences), encouraging fire safety tip in Chinese that fits the theme of "becoming a hero".`
    });
    return response.text || "保持警惕，筑牢消防安全防线。";
  } catch (error) {
    return "安全用火，幸福你我他。";
  }
}

export async function generateQuizQuestion() {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "生成一个关于消防安全的多选题。要求：包含问题、4个选项（A,B,C,D）、正确答案索引（0-3）和简短解析。语言：中文。",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            answerIndex: { type: Type.NUMBER },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "answerIndex", "explanation"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Quiz generation error:", error);
    return {
      question: "发现火灾时，应拨打哪个电话？",
      options: ["110", "119", "120", "122"],
      answerIndex: 1,
      explanation: "119是火警电话，发现火灾应立即拨打。"
    };
  }
}
