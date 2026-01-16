
import { GoogleGenAI, Type } from "@google/genai";
import { VideoMetadata } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const extractVideoMetadata = async (url: string): Promise<VideoMetadata> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract potential video metadata (title, platform, duration, author) from this social media URL: ${url}. If it's a known platform like YouTube, Instagram, TikTok, Facebook, or Twitter, specify it. Provide a placeholder image URL for the thumbnail.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            platform: { type: Type.STRING },
            duration: { type: Type.STRING },
            author: { type: Type.STRING },
            thumbnail: { type: Type.STRING }
          },
          required: ["title", "platform", "thumbnail"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    
    // Ensure platform is valid
    const platforms = ['YouTube', 'Instagram', 'TikTok', 'Facebook', 'Twitter'];
    const detectedPlatform = platforms.find(p => data.platform?.toLowerCase().includes(p.toLowerCase())) || 'Unknown';

    return {
      title: data.title || "Unknown Video",
      platform: detectedPlatform as any,
      thumbnail: `https://picsum.photos/seed/${Math.random()}/400/225`,
      duration: data.duration || "0:00",
      author: data.author || "Unknown Creator"
    };
  } catch (error) {
    console.error("Metadata extraction failed:", error);
    return {
      title: "Extracted Video Content",
      platform: "Unknown",
      thumbnail: "https://picsum.photos/400/225",
      duration: "0:00",
      author: "Unknown"
    };
  }
};
