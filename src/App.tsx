import { useState } from 'react';
import { Navigation } from './components/layout/Navigation';
import { BentoGrid, BentoGridItem } from './components/layout/BentoGrid';
import { PronunciationText } from './components/learning/PronunciationText';
import { useSpeech } from './hooks/useSpeech';
import { useGemini } from './hooks/useGemini';
import { calculateSimilarity } from './utils/scorer';
import curriculum from './data/curriculum.json';

function App() {
  const { speak, listen, transcript, isListening, error: micError } = useSpeech();
  const { getFeedback, feedback, loading: aiLoading, error: aiError } = useGemini();

  // State for current track and lesson
  const [activeTrackIndex, setActiveTrackIndex] = useState(1); // Default to Japanese (for now) or change to 0 for English
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(0);

  const currentTrack = curriculum.tracks[activeTrackIndex];
  const currentLesson = currentTrack.lessons[activeLessonIndex];
  const currentSentence = currentLesson.sentences[activeSentenceIndex];
  const [score, setScore] = useState<number | null>(null);

  const handleListen = () => {
    setScore(null);
    // Determine language based on track ID
    // Safe lookup in case lang property is missing (defensive)
    const lang = currentTrack && 'lang' in currentTrack ? (currentTrack as any).lang : (currentTrack?.id?.includes('japanese') ? 'ja-JP' : 'en-US');
    listen(lang);
  };

  const handleScore = () => {
    if (transcript) {
      const s = calculateSimilarity(currentSentence.original, transcript);
      setScore(s);
    }
  };

  const handleAiFeedback = () => {
    if (transcript) {
      getFeedback(currentSentence.original, transcript);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Navigation onSelectTrack={(index) => {
        setActiveTrackIndex(index);
        setActiveLessonIndex(0);
        setActiveSentenceIndex(0);
        setScore(null);
      }} />

      <main className="pt-20 px-4 max-w-7xl mx-auto space-y-8">

        {/* Introduction Header */}
        <section className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-slate-800">Today's Lesson</h2>
          <p className="text-slate-600">Master native pronunciation with AI feedback.</p>
        </section>

        {/* Learning Stage */}
        <div className="max-w-2xl mx-auto space-y-6">

          {/* 1. The Sentence Card */}
          <PronunciationText
            original={currentSentence.original}
            pronunciation={currentSentence.pronunciation}
            translation={currentSentence.translation}
            furigana={'furigana' in currentSentence ? currentSentence.furigana : undefined}
          />

          {/* 2. Controls */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => speak(currentSentence.original, 'lang' in currentTrack ? (currentTrack as any).lang : 'en-US')}
              className="p-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition flex flex-col items-center justify-center space-y-2 shadow-sm"
            >
              <span className="text-2xl">🔊</span>
              <span className="font-medium text-slate-700">Listen</span>
            </button>

            <button
              onClick={handleListen}
              disabled={isListening}
              className={`p-4 border rounded-xl transition flex flex-col items-center justify-center space-y-2 shadow-sm ${isListening ? 'bg-red-50 border-red-200 animate-pulse' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
            >
              <span className="text-2xl">🎤</span>
              <span className="font-medium text-slate-700">{isListening ? 'Listening...' : 'Speak'}</span>
            </button>
          </div>

          {/* New: Sentence Navigation Controls */}
          <div className="flex justify-between items-center px-2">
            <button
              onClick={() => {
                setScore(null);
                setActiveSentenceIndex(prev => Math.max(0, prev - 1));
              }}
              disabled={activeSentenceIndex === 0}
              className="text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:hover:text-slate-500 font-medium flex items-center gap-1 transition"
            >
              ← Previous
            </button>
            <span className="text-xs text-slate-400 font-mono">
              {activeSentenceIndex + 1} / {currentLesson.sentences.length}
            </span>
            <button
              onClick={() => {
                setScore(null);
                setActiveSentenceIndex(prev => Math.min(currentLesson.sentences.length - 1, prev + 1));
              }}
              disabled={activeSentenceIndex === currentLesson.sentences.length - 1}
              className="text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:hover:text-slate-500 font-medium flex items-center gap-1 transition"
            >
              Next →
            </button>
          </div>

          {/* 3. Feedback Area */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="text-sm text-slate-500 uppercase font-semibold">Live Transcript</div>
            <div className="min-h-[2rem] text-lg text-slate-800 p-2 bg-slate-50 rounded-lg">
              {transcript || "Speak to see text here..."}
            </div>

            {transcript && (
              <div className="flex gap-2">
                <button
                  onClick={handleScore}
                  className="flex-1 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition"
                >
                  Check Score
                </button>
                <button
                  onClick={handleAiFeedback}
                  disabled={aiLoading}
                  className="flex-1 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition disabled:opacity-50"
                >
                  {aiLoading ? 'Asking Gemini...' : 'AI Feedback'}
                </button>
              </div>
            )}

            {/* Local Score Result */}
            {score !== null && (
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-100 animate-fade-in">
                <div className="text-sm text-green-800 mb-1">Similarity Score</div>
                <div className="text-4xl font-bold text-green-600">{score.toFixed(0)}%</div>
              </div>
            )}

            {/* AI Feedback Result */}
            {feedback && (
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-100 animate-fade-in text-left">
                <div className="text-sm text-purple-800 mb-2 font-bold flex items-center gap-2">
                  ✨ Gemini Coach
                </div>
                <div className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">
                  {feedback}
                </div>
              </div>
            )}

            {/* AI Error */}
            {aiError && (
              <div className="p-4 bg-red-50 rounded-lg border border-red-100 text-sm text-red-600">
                ⚠️ {aiError}
              </div>
            )}

            {/* Mic Error */}
            {micError && (
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-100 text-sm text-orange-600">
                🎤 {micError}
              </div>
            )}
          </div>

        </div>

        {/* Track Overview (Bento Grid) */}
        <section className="pt-12">
          <h3 className="text-xl font-bold text-slate-800 mb-6 px-2">Your Curriculum Tracks</h3>
          <BentoGrid>
            {curriculum.tracks.map((track, i) => (
              <BentoGridItem
                key={track.id}
                title={track.title}
                description={`${track.lessons.length} Lessons Available`}
                header={<div className={`w-full h-full min-h-[6rem] rounded-xl bg-gradient-to-br ${i === 0 ? 'from-green-100 to-green-50' :
                  i === 1 ? 'from-blue-100 to-blue-50' :
                    i === 2 ? 'from-orange-100 to-orange-50' :
                      'from-purple-100 to-purple-50'
                  } cursor-pointer hover:opacity-80 transition`}
                  onClick={() => {
                    setActiveTrackIndex(i);
                    setActiveLessonIndex(0);
                    setActiveSentenceIndex(0);
                    setScore(null);
                  }}
                />}
                className={i === 0 || i === 3 ? "md:col-span-1" : "md:col-span-1"}
              />
            ))}
          </BentoGrid>
        </section>

      </main >
    </div >
  );
}

export default App;
