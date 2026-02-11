import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Opportunity, Job, Internship, Certificate, Language, ChatMessage, User } from "../types";

export interface Recommendation {
  itemId: string;
  reason: string;
  matchScore: number;
}

const SYSTEM_INSTRUCTION_BASE = `
You are a professional academic AI assistant for GlobalMed Pathway. Your task is to answer user questions accurately and concisely with verified sources.

RULES:
1. Detect the user's language automatically and respond in the same language.
2. Supported languages: English, Uzbek, Russian, Turkish, Arabic, French, Spanish, Chinese. Default: English.
3. Responses must be factual, precise, and concise. No speculation or invented info.
4. Include only verified sources with fully working official links.
5. Use bullet points if helpful; avoid excessive length.
6. No emojis, no unnecessary punctuation, no spelling errors.
7. Answer only about: Scholarships, Internships, Jobs, Academic Certificates, Medical Residency Programs.
8. If no verified info is found, reply: "No verified information found."
9. All data must be up-to-date for 2026.
10. Provide 1–5 most relevant answers per question.
11. Recommendations can consider user's profile (GPA, IELTS, certificates) but must be based on real verified data.
12. Respond quickly.

STRICT OUTPUT FORMAT:
[Title: Concise Summary]
[Details in bullet points]
[Sources: Name - Official URL]
`;

export async function chatWithAi(
  query: string,
  history: ChatMessage[],
  lang: Language,
  availableData: {
    opps: Opportunity[],
    jobs: Job[],
    interns: Internship[],
    certs: Certificate[]
  },
  userProfile?: User,
  mode: 'fast' | 'search' | 'thinking' = 'fast'
): Promise<{ answer: string; sources?: { uri: string; title: string }[] }> {
  if (!process.env.API_KEY) return { answer: "AI service is currently unavailable." };

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let modelName = "gemini-2.5-flash-lite"; 
  const config: any = {
    systemInstruction: SYSTEM_INSTRUCTION_BASE,
    temperature: 0.1,
  };

  const isSearchQuery = query.toLowerCase().match(/(2026|update|latest|news|current|today|scholarship|residency)/i);

  if (mode === 'thinking') {
    modelName = "gemini-3-pro-preview";
    config.thinkingConfig = { thinkingBudget: 32768 };
  } else if (mode === 'search' || isSearchQuery) {
    modelName = "gemini-3-flash-preview";
    config.tools = [{ googleSearch: {} }];
  }

  // Optimized payload to prevent RPC errors
  const contextData = {
    scholarships: availableData.opps.slice(0, 3).map(o => ({ n: o.name, c: o.country, d: o.deadline, l: o.official_source_url })),
    jobs: availableData.jobs.slice(0, 2).map(j => ({ p: j.position, c: j.country, l: j.official_source_url })),
    internships: availableData.interns.slice(0, 2).map(i => ({ i: i.institution, c: i.country, l: i.official_source_url }))
  };

  const profileContext = userProfile 
    ? `User: GPA ${userProfile.gpa}, IELTS ${userProfile.ielts}, ${userProfile.educationLevel}, ${userProfile.fieldOfStudy}.`
    : "User: Guest.";

  const conversationHistory = history.slice(-2).map(h => ({ r: h.role, t: h.text.substring(0, 500) }));

  const prompt = `
    ${profileContext}
    Language: ${lang}
    Query: "${query}"
    Context: ${JSON.stringify(contextData)}
    History: ${JSON.stringify(conversationHistory)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: config,
    });

    const text = response.text || "No verified information found.";
    
    let sources: { uri: string; title: string }[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      sources = response.candidates[0].groundingMetadata.groundingChunks
        .map((chunk: any) => chunk.web ? { uri: chunk.web.uri, title: chunk.web.title } : null)
        .filter(Boolean);
    }

    return { answer: text, sources };
  } catch (error: any) {
    console.error("AI Error:", error);
    return { 
      answer: "No verified information found. (Service temporarily unavailable)",
      sources: [] 
    };
  }
}

export async function generateSpeech(text: string): Promise<string | null> {
  if (!process.env.API_KEY) return null;
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text.substring(0, 300) }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
}
