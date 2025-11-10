import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const executeTask = async (task: string): Promise<string> => {
  const prompt = `
    You are Zyntra, a highly capable autonomous AI agent. Your goal is to assist the user by completing the task they have specified.
    Be concise, accurate, and provide the output in a clear, usable format.

    User Task: "${task}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro", // Using a more capable model for general tasks
      contents: prompt,
      config: {
        temperature: 0.9, // Adjusted from 0.1 to resolve API validation error.
      },
    });

    const text = response.text.trim();
    if (!text) {
      throw new Error("The API returned an empty response. The agent may not have been able to complete the task.");
    }

    return text;

  } catch (error) {
    console.error("Error executing task:", error);
    if (error instanceof Error && error.message.includes('SAFETY')) {
        throw new Error("The request was blocked due to safety settings. Please modify your task and try again.");
    }
    throw new Error("The agent failed to execute the task. Please try again later.");
  }
};