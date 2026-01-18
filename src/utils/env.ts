export const ENV = {
    GEMINI_API_KEY: import.meta.env.VITE_GEMINI_API_KEY || '',
    IS_DEV: import.meta.env.DEV,
};

export const hasApiKey = () => !!ENV.GEMINI_API_KEY;
