import { useState, useCallback, useEffect } from 'react';

interface UseSpeechReturn {
    speak: (text: string, lang?: string) => void;
    listen: (lang?: string) => void;
    stopListening: () => void;
    isListening: boolean;
    transcript: string;
    resetTranscript: () => void;
    speaking: boolean;
    supported: boolean;
    error: string | null;
    permissionState: PermissionState;
}

export const useSpeech = (): UseSpeechReturn => {
    const [supported, setSupported] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [speaking, setSpeaking] = useState(false);
    const [permissionState, setPermissionState] = useState<PermissionState>('prompt');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!('speechSynthesis' in window) || !('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            setSupported(false);
            setError("Browser not supported");
            return;
        }
        setSupported(true);

        // Check permission state
        if (navigator.permissions && navigator.permissions.query) {
            navigator.permissions.query({ name: 'microphone' as PermissionName })
                .then((permissionStatus) => {
                    setPermissionState(permissionStatus.state);
                    permissionStatus.onchange = () => {
                        setPermissionState(permissionStatus.state);
                    };
                })
                .catch((err) => {
                    console.warn("Permission API not supported or error:", err);
                });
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

    const listen = useCallback(async (lang = 'en-US') => {
        if (!supported) return;

        setError(null);

        // Explicitly request permission first to ensure prompt appears
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Stop the stream immediately, we just wanted the permission
            stream.getTracks().forEach(track => track.stop());
        } catch (err) {
            setError("Microphone permission denied. Please allow access in browser settings.");
            return;
        }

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

    const resetTranscript = useCallback(() => {
        setTranscript('');
        setError(null);
    }, []);

    const stopListening = () => {
        // Logic to stop if needed manually
        // Recognition stops auto in non-continuous mode
    };

    return { speak, listen, stopListening, resetTranscript, isListening, transcript, speaking, supported, error, permissionState };
};
