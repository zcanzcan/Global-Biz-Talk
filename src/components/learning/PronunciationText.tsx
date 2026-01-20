import React from 'react';
import type { WordFeedback } from '../../utils/scorer';

interface PronunciationTextProps {
    original: string;
    pronunciation: string;
    translation: string;
    furigana?: string; // HTML string with ruby tags
    speechResults?: WordFeedback[];
}

export const PronunciationText: React.FC<PronunciationTextProps> = ({
    original,
    pronunciation,
    translation,
    furigana,
    speechResults
}) => {
    return (
        <div className="flex flex-col items-center justify-center p-6 bg-white/5 backdrop-blur-md rounded-2xl shadow-xl border border-white/10 text-center space-y-6 transition-all">

            {/* Target Language Text with Word-level Highlighting */}
            <div className="text-2xl md:text-4xl font-bold tracking-tight text-white">
                {speechResults ? (
                    <div className="flex flex-wrap justify-center gap-x-2 gap-y-1">
                        {speechResults.map((result, idx) => (
                            <span
                                key={idx}
                                className={`transition-colors duration-500 ${result.isCorrect
                                    ? 'text-emerald-400'
                                    : 'text-rose-400 underline decoration-rose-500/50 decoration-2 underline-offset-4'
                                    }`}
                            >
                                {result.word}
                            </span>
                        ))}
                    </div>
                ) : furigana ? (
                    <span dangerouslySetInnerHTML={{ __html: furigana }} />
                ) : (
                    <span>{original}</span>
                )}
            </div>

            {/* Korean Pronunciation Guide */}
            <div className="text-xl md:text-2xl font-medium text-blue-400 bg-blue-500/10 px-4 py-1 rounded-full border border-blue-500/20">
                {pronunciation}
            </div>

            {/* Translation */}
            <div className="text-base md:text-lg text-slate-400 italic">
                "{translation}"
            </div>

            {/* Legend if results present */}
            {speechResults && (
                <div className="mt-4 flex space-x-4 text-xs font-medium text-slate-500">
                    <div className="flex items-center">
                        <span className="w-2 h-2 bg-emerald-400 rounded-full mr-2"></span>
                        좋은 발음
                    </div>
                    <div className="flex items-center">
                        <span className="w-2 h-2 bg-rose-400 rounded-full mr-2"></span>
                        확인이 필요해요
                    </div>
                </div>
            )}
        </div>
    );
};
