import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ENV } from '../utils/env';
import { incrementApiCount, isHardStopped } from '../utils/costGuard';

const genAI = new GoogleGenerativeAI(ENV.GEMINI_API_KEY || '');

export interface GeneratedSentence {
    original: string;
    pronunciation: string;
    translation: string;
    furigana?: string;
}

export const useSentenceGenerator = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const generateSentence = async (lang: string, type: string): Promise<GeneratedSentence | null> => {
        if (isHardStopped()) {
            setError("API Limit Reached. Cannot generate new sentence.");
            return null;
        }

        if (!ENV.GEMINI_API_KEY) {
            setError("API Key is missing.");
            return null;
        }

        setLoading(true);
        setError(null);

        try {
            incrementApiCount();
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });

            const prompt = `
                Generate a single ${type} sentence in ${lang === 'ja-JP' ? 'Japanese' : 'English'}.
                The sentence should be for a beginner learner.
                
                Respond ONLY with a valid JSON object in this format:
                {
                    "original": "sentence text",
                    "pronunciation": "Korean phonetic guide (e.g. 'I am' -> '아이 엠')",
                    "translation": "Korean meaning",
                    "furigana": "Japanese only: ruby tag format if applicable, otherwise keep empty"
                }

                Example for Japanese:
                {
                    "original": "お疲れ様です。",
                    "pronunciation": "오츠카레사마데스",
                    "translation": "수고하셨습니다.",
                    "furigana": "<ruby>お疲れ様<rt>おつかれさま</rt></ruby>です。"
                }
            `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text().trim();

            // Basic JSON extraction in case of markdown blocks
            const jsonStr = text.startsWith('```json') ? text.split('```json')[1].split('```')[0] : text;
            return JSON.parse(jsonStr) as GeneratedSentence;

        } catch (err: any) {
            console.error("Generation Error:", err);
            setError("Failed to generate sentence. Please try again.");
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { generateSentence, loading, error };
};
