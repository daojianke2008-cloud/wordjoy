import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Word } from '../types';

// Helper to get AI instance safely
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateWordsByTopic = async (topic: string, count: number = 10): Promise<Word[]> => {
  const ai = getAI();
  if (!ai) throw new Error("API Key missing");

  const prompt = `Generate a list of ${count} English vocabulary words related to the topic: "${topic}" for primary school students. 
  Provide:
  1. The English word (term)
  2. The simple Chinese meaning (definition)`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING },
            definition: { type: Type.STRING }
          },
          required: ["term", "definition"]
        }
      }
    }
  });

  const rawData = JSON.parse(response.text || "[]");
  
  return rawData.map((item: any) => ({
    id: crypto.randomUUID(),
    term: item.term,
    definition: item.definition,
    mastered: false,
    inReviewList: false
  }));
};

// --- Audio Decoding Helpers for Gemini Raw PCM ---

// Singleton AudioContext to prevent "Too many AudioContexts" error
let globalAudioContext: AudioContext | null = null;

const getAudioContext = () => {
  if (!globalAudioContext) {
    const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
    globalAudioContext = new AudioCtor({ sampleRate: 24000 });
  }
  return globalAudioContext;
};

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): AudioBuffer {
  // Create a new buffer based on the length of the data
  // data is Uint8, we need to view it as Int16
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // Convert PCM 16-bit to Float [-1.0, 1.0]
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Advanced TTS using Gemini
export const playGeminiTTS = async (text: string) => {
  const ai = getAI();
  
  // Fallback to browser Speech API if no API key or other issue
  if (!ai) {
    console.warn("Gemini AI not available, falling back to browser TTS");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: { parts: [{ text }] },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      // Gemini TTS returns raw PCM at 24kHz usually
      const sampleRate = 24000;
      const audioContext = getAudioContext();
      
      // Ensure context is running (browsers suspend it sometimes)
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      const pcmBytes = decode(base64Audio);
      // decodeAudioData is synchronous in our manual implementation, but we can treat it simply
      const audioBuffer = decodeAudioData(pcmBytes, audioContext, sampleRate, 1);
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
    } else {
      throw new Error("No audio data returned");
    }
  } catch (error) {
    console.error("Gemini TTS failed, falling back to browser TTS", error);
    // Fallback
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  }
};