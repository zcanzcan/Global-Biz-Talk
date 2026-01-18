import React from 'react';

interface PronunciationTextProps {
    original: string;
    pronunciation: string;
    translation: string;
    furigana?: string; // HTML string with ruby tags
}

export const PronunciationText: React.FC<PronunciationTextProps> = ({ original, pronunciation, translation, furigana }) => {
    return (
        <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-slate-100 text-center space-y-4">

            {/* Target Language Text */}
            <div className="text-2xl md:text-3xl font-bold text-slate-800">
                {furigana ? (
                    // Dangerous HTML is used for Ruby tags. In a real app, sanitize this!
                    <span dangerouslySetInnerHTML={{ __html: furigana }} />
                ) : (
                    <span>{original}</span>
                )}
            </div>

            {/* Korean Pronunciation Guide (The "Vibe" Feature) */}
            <div className="text-lg md:text-xl font-medium text-indigo-500">
                [{pronunciation}]
            </div>

            {/* Translation */}
            <div className="text-sm md:text-base text-slate-500">
                {translation}
            </div>

        </div>
    );
};
