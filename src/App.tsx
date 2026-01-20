import { useState, useEffect } from 'react';
import { Navigation } from './components/layout/Navigation';
import { BentoGrid, BentoGridItem } from './components/layout/BentoGrid';
import { PronunciationText } from './components/learning/PronunciationText';
import { useSpeech } from './hooks/useSpeech';
import { useGemini } from './hooks/useGemini';
import { useSentenceGenerator } from './hooks/useSentenceGenerator';
import { CostWarningModal } from './components/ui/CostWarningModal';
import { calculateSimilarity, compareWords, type WordFeedback } from './utils/scorer';
import { getApiUsage } from './utils/costGuard';
import curriculumData from './data/curriculum.json';

function App() {
  const { speak, listen, transcript, resetTranscript, isListening, error: micError, permissionState } = useSpeech();
  const { getFeedback, feedback, loading: aiLoading, error: aiError } = useGemini();
  const { generateSentence, loading: genLoading, error: genError } = useSentenceGenerator();

  // State for curriculum (to allow dynamic additions)
  const [curriculum, setCurriculum] = useState(curriculumData);
  const [activeTrackIndex, setActiveTrackIndex] = useState(1);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [wordResults, setWordResults] = useState<WordFeedback[] | undefined>(undefined);
  const [showCostModal, setShowCostModal] = useState(false);

  const currentTrack = curriculum.tracks[activeTrackIndex];
  const currentLesson = currentTrack.lessons[activeLessonIndex];
  const currentSentence = currentLesson.sentences[activeSentenceIndex];

  // Periodic usage update for the bar
  const [usage, setUsage] = useState(getApiUsage());
  useEffect(() => {
    setUsage(getApiUsage());
  }, [aiLoading, genLoading]);

  // Check usage and maybe show modal
  useEffect(() => {
    if (usage.percentage >= 80) setShowCostModal(true);
  }, [usage.percentage]);

  const handleListen = () => {
    setScore(null);
    setWordResults(undefined);
    const lang = (currentTrack as any)?.lang || (currentTrack?.title?.toLowerCase().includes('japanese') ? 'ja-JP' : 'en-US');
    listen(lang);
  };

  const handleScore = () => {
    if (transcript) {
      const s = calculateSimilarity(currentSentence.original, transcript);
      const results = compareWords(currentSentence.original, transcript);
      setScore(s);
      setWordResults(results);
    }
  };

  const handleAiFeedback = () => {
    if (transcript) {
      getFeedback(currentSentence.original, transcript);
    }
  };

  const handleNewSentence = async () => {
    const lang = 'lang' in currentTrack ? (currentTrack as any).lang : 'en-US';
    const type = currentTrack.title;

    const newSentence = await generateSentence(lang, type);

    if (newSentence) {
      const updatedCurriculum = { ...curriculum };
      const newId = `ai-${Date.now()}`;

      // Append to the list so user can go back
      updatedCurriculum.tracks[activeTrackIndex].lessons[activeLessonIndex].sentences.push({
        ...newSentence,
        id: newId
      } as any);

      setCurriculum(updatedCurriculum);
      setActiveSentenceIndex(updatedCurriculum.tracks[activeTrackIndex].lessons[activeLessonIndex].sentences.length - 1);
      setScore(null);
    }
  };

  return (
    <div className="min-h-screen font-sans pb-20 text-slate-100">

      {showCostModal && <CostWarningModal onClose={() => setShowCostModal(false)} />}

      {/* Permission Warning Banner */}
      {permissionState === 'denied' && (
        <div className="bg-red-500 text-white text-center py-2 px-4 text-sm font-bold animate-pulse">
          🎤 마이크 권한이 차단되었습니다. 상단 주소창 자물쇠 버튼을 눌러 허용해주세요.
        </div>
      )}

      {/* Top Usage Bar */}
      <div className="border-b border-white/5 px-4 py-2 flex justify-end bg-black/20 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
          <span className="text-red-400 font-bold">SAFETY GUARD</span>
          <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full ${usage.percentage >= 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-blue-400'}`}
              style={{ width: `${usage.percentage}%` }}
            />
          </div>
          <span>{usage.current}/{usage.limit}</span>
        </div>
      </div>

      <Navigation onSelectTrack={(index) => {
        setActiveTrackIndex(index);
        setActiveLessonIndex(0);
        setActiveSentenceIndex(0);
        setScore(null);
        setWordResults(undefined);
        resetTranscript();
      }} />

      <main className="pt-10 px-4 max-w-7xl mx-auto space-y-8">

        {/* Introduction Header */}
        <section className="text-center space-y-2 mb-12">
          <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            Today's Lesson
          </h2>
          <p className="text-slate-400">Master native pronunciation with AI feedback.</p>
        </section>

        {/* Learning Stage */}
        <div className="max-w-2xl mx-auto space-y-6">

          {/* 1. The Sentence Card */}
          <PronunciationText
            original={currentSentence.original}
            pronunciation={currentSentence.pronunciation}
            translation={currentSentence.translation}
            furigana={'furigana' in currentSentence ? (currentSentence as any).furigana : undefined}
            speechResults={wordResults}
          />

          {/* New AI Sentence Button */}
          <button
            onClick={handleNewSentence}
            disabled={genLoading}
            className="w-full py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {genLoading ? <span className="animate-spin">⏳</span> : '✨'}
            {genLoading ? 'AI 생성 중...' : 'AI로 새로운 문제 만들기'}
          </button>

          {/* 2. Controls */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => speak(currentSentence.original, 'lang' in currentTrack ? (currentTrack as any).lang : 'en-US')}
              className="p-4 glass hover:bg-white/10 transition flex flex-col items-center justify-center space-y-2 group"
            >
              <span className="text-2xl group-hover:scale-110 transition">🔊</span>
              <span className="font-medium text-slate-300">Listen</span>
            </button>

            <button
              onClick={handleListen}
              disabled={isListening}
              className={`p-4 glass transition flex flex-col items-center justify-center space-y-2 ${isListening ? 'bg-red-500/20 border-red-500/50 animate-pulse' : 'hover:bg-white/10'
                }`}
            >
              <span className="text-2xl">{isListening ? '⏹️' : '🎤'}</span>
              <span className="font-medium text-slate-300">{isListening ? 'Listening...' : 'Speak'}</span>
            </button>
          </div>

          {/* New: Sentence Navigation Controls */}
          <div className="flex justify-between items-center px-4">
            <button
              onClick={() => {
                setScore(null);
                setWordResults(undefined);
                resetTranscript();
                setActiveSentenceIndex(prev => Math.max(0, prev - 1));
              }}
              disabled={activeSentenceIndex === 0}
              className="text-slate-400 hover:text-white disabled:opacity-30 font-medium flex items-center gap-1 transition"
            >
              ← Previous
            </button>
            <span className="text-xs text-slate-500 font-mono bg-white/5 px-3 py-1 rounded-full">
              {activeSentenceIndex + 1} / {currentLesson.sentences.length}
            </span>
            <button
              onClick={() => {
                setScore(null);
                setWordResults(undefined);
                resetTranscript();
                setActiveSentenceIndex(prev => Math.min(currentLesson.sentences.length - 1, prev + 1));
              }}
              disabled={activeSentenceIndex === currentLesson.sentences.length - 1}
              className="text-slate-400 hover:text-white disabled:opacity-30 font-medium flex items-center gap-1 transition"
            >
              Next →
            </button>
          </div>

          {/* 3. Feedback Area */}
          <div className="glass p-8 space-y-6">
            <div className="text-xs text-slate-500 uppercase font-bold tracking-widest">Live Transcript</div>
            <div className={`min-h-[3rem] text-xl p-4 bg-black/20 rounded-2xl border border-white/5 transition-all ${transcript ? 'text-white' : 'text-slate-600 italic'}`}>
              {transcript || "인식된 문장이 여기에 표시됩니다..."}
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
              <div className="text-center p-6 bg-emerald-500/10 rounded-2xl border border-emerald-500/30 animate-fade-in shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                <div className="text-xs text-emerald-400 font-bold uppercase tracking-widest mb-2">Similarity Score</div>
                <div className="text-5xl font-bold text-emerald-400">{score.toFixed(0)}%</div>
              </div>
            )}

            {/* AI Feedback Result */}
            {feedback && (
              <div className="p-6 bg-purple-500/10 rounded-2xl border border-purple-500/30 animate-fade-in text-left shadow-[0_0_20px_rgba(168,85,247,0.1)]">
                <div className="text-xs text-purple-400 mb-3 font-bold flex items-center gap-2 uppercase tracking-widest">
                  ✨ Gemini Coach
                </div>
                <div className="text-slate-300 whitespace-pre-wrap text-sm leading-relaxed">
                  {feedback}
                </div>
              </div>
            )}

            {/* AI/Generation Errors */}
            {(aiError || genError) && (
              <div className="p-4 bg-red-50 rounded-lg border border-red-100 text-sm text-red-600">
                ⚠️ {aiError || genError}
              </div>
            )}

            {/* Mic Error with Guide */}
            {micError && (
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-100 text-sm text-orange-800">
                <div className="font-bold flex items-center gap-2 mb-2">
                  🚫 마이크 권한 오류 (Microphone Error)
                </div>
                <div className="text-orange-700 font-medium mb-3">
                  {micError}
                </div>

                <div className="bg-white p-3 rounded border border-orange-200 text-xs text-slate-600 space-y-2">
                  <p className="font-bold text-indigo-600 text-sm">💡 해결 방법 (How to fix):</p>
                  <ol className="list-decimal pl-4 space-y-1 leading-relaxed">
                    <li>현재 보고 계신 <strong>인터넷 주소창의 가장 왼쪽</strong>을 보세요.</li>
                    <li><strong>자물쇠 아이콘(🔒)</strong> 또는 <strong>설정 아이콘</strong>을 클릭하세요.</li>
                    <li>나오는 메뉴에서 <strong>'마이크(Microphone)'</strong> 권한 스위치를 찾아 주세요.</li>
                    <li>스위치를 켜서 <strong>'허용(Allow)'</strong>으로 바꿔주세요.</li>
                    <li>마지막으로 페이지를 <strong>새로고침</strong> 해주세요.</li>
                  </ol>
                </div>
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
