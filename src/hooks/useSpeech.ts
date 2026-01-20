import { useState, useCallback, useEffect } from 'react';

interface UseSpeechReturn {
    speak: (text: string, lang?: string) => void;
    listen: (lang?: string) => void;
    stopListening: () => void;
    isListening: boolean;
    transcript: string;
    speaking: boolean;
    supported: boolean;
    error: string | null;
}

export const useSpeech = (): UseSpeechReturn => {
    const [supported, setSupported] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [speaking, setSpeaking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if ('speechSynthesis' in window && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            setSupported(true);
        } else {
            setError("Browser not supported");
        }
    }, []);

    const speak = useCallback((text: string, lang = 'en-US') => {
        if (!supported) return;

        // Create new utterance
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = 0.9; // Slightly slower for learning

        utterance.onstart = () => setSpeaking(true);
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = (e) => console.error("TTS Error:", e);

        window.speechSynthesis.cancel(); // Stop overlap
        window.speechSynthesis.speak(utterance);
    }, [supported]);

    const listen = useCallback((lang = 'en-US') => {
        if (!supported) return;

        setError(null);

        // Type definition hack for non-standard API
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.continuous = false; // Stop after one sentence
        recognition.interimResults = true;
        recognition.lang = lang;

        recognition.onstart = () => {
            setIsListening(true);
            setTranscript('');
        };

        recognition.onresult = (event: any) => {
            const current = event.resultIndex;
            const result = event.results[current][0].transcript;
            setTranscript(result);
        };

        recognition.onerror = (event: any) => {
            console.error("STT Error:", event.error);
            setError(`Microphone Error: ${event.error}`);
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        try {
            recognition.start();
        } catch (err: any) {
            console.error("STT Start Error:", err);
            setError("Failed to start microphone. Refresh page.");
        }
    }, [supported]);

    const stopListening = () => {
        // Logic to stop if needed manually
        // Recognition stops auto in non-continuous mode
    };

    return { speak, listen, stopListening, isListening, transcript, speaking, supported, error };
};
