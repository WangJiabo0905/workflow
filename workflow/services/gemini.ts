import { GoogleGenAI } from "@google/genai";
import { DayRecord } from "../types";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
};

export const generateProductivityInsight = async (records: DayRecord[]): Promise<string> => {
  const ai = getClient();
  if (!ai) return "Please configure your API Key to get AI insights.";

  // Prepare the data for the prompt (last 7 days usually sufficient for a quick insight)
  const recentRecords = records.slice(0, 7);
  
  const summaryText = recentRecords.map(r => 
    `Date: ${r.dateStr}, Total Work: ${(r.totalMs / (1000 * 60 * 60)).toFixed(2)} hours`
  ).join('\n');

  const prompt = `
    You are a productivity coach. Here is my work log for the recent days (Note: A work day starts at 6AM):
    ${summaryText}

    Please provide a concise, friendly, and motivational summary of my work week. 
    1. Highlight the most productive day.
    2. Mention if the trend is increasing or decreasing.
    3. Give one short piece of advice for work-life balance or focus.
    Keep the response under 150 words. Use emojis sparingly but effectively.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate insight.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to AI service. Please check your network or API key.";
  }
};