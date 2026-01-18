import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { checkApiLimit, incrementApiCount } from '../utils/costGuard';
import { ENV } from '../utils/env';

const genAI = new GoogleGenerativeAI(ENV.GEMINI_API_KEY || 'YOUR_API_KEY_HERE');

export const useGemini = () => {
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const getFeedback = async (original: string, userTranscript: string) => {
        // 1. Cost Guard Check
        if (!checkApiLimit()) {
            setError("Daily API Limit Reached (Cost Guard). Please try again tomorrow or increase limit.");
            return;
        }

        // 2. Safety Check for Missing Key
        if (!ENV.GEMINI_API_KEY) {
            setError("API Key is missing. Please set VITE_GEMINI_API_KEY in your .env file.");
            return;
        }

        setLoading(true);
        setError(null);
        setFeedback(null);

        try {
            // 3. Increment usage count BEFORE tracking the call (Conservative approach)
            incrementApiCount();

            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const prompt = `
        You are an English/Japanese language tutor.
        Original sentence: "${original}"
        User said: "${userTranscript}"
        
        Provide concise feedback in Korean. 
        1. Is the meaning conveyed?
        2. Point out any specific pronunciation or grammar mistakes based on the transcript.
        3. Suggest a more natural native expression if applicable.
        Keep the response under 150 characters if possible.
      `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            setFeedback(text);

        } catch (err: any) {
            setError(err.message || "Failed to fetch AI feedback");
        } finally {
            setLoading(false);
        }
    };

    return { getFeedback, feedback, loading, error };
};
