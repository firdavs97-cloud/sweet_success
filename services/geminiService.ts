
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMotivationalMessage = async (taskTitle: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `A child just finished a task called "${taskTitle}". As "Glaze the Sweet Spirit", give them a very short, enthusiastic 1-sentence praise message with emojis. Use candy metaphors!`,
    });
    return response.text?.trim() || "You did it! You're a sugar star! 🌟";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Amazing job! Keep going! 🍬";
  }
};

export const suggestTasks = async (alreadySuggested: string[], age: number) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest 6 fun, creative, and diverse tasks suitable for a ${age}-year-old child. 
      Mix these categories: 
      1. Physical (movement/exercise)
      2. Kindness (social/emotional)
      3. Creative (art/imagination)
      4. Helpful (chores/responsibility)
      5. Educational (learning/reading)
      The tasks should be achievable and safe for their age.
      Keep them under 5 words each. Do not suggest: ${alreadySuggested.join(', ')}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              task: { type: Type.STRING },
              reward: { type: Type.NUMBER, description: "Reward between 10 and 30 based on effort" }
            },
            required: ["task", "reward"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return [
      { task: "Hop like a bunny", reward: 10 },
      { task: "Draw a colorful heart", reward: 15 },
      { task: "Tidy 3 things", reward: 10 },
      { task: "Sing the ABCs", reward: 12 },
      { task: "Help with the dishes", reward: 20 }
    ];
  }
};
