import React, { useState, useEffect, useCallback } from 'react';
import { Word } from '../types';
import { playGeminiTTS } from '../services/geminiService';
import { Volume2, Sparkles, ChevronLeft, ChevronRight, ArrowLeftRight, Star } from 'lucide-react';

interface FlashcardsProps {
  words: Word[];
  onExit: () => void;
  onToggleReviewList?: (wordId: string) => void;
}

type StudyMode = 'EN_ZH' | 'ZH_EN';

const Flashcards: React.FC<FlashcardsProps> = ({ words, onExit, onToggleReviewList }) => {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [studyMode, setStudyMode] = useState<StudyMode>('EN_ZH');

  // Reset flip state when mode changes
  useEffect(() => {
    setIsFlipped(false);
  }, [studyMode]);

  if (words.length === 0) return null;

  const currentWord = words[index];
  const isInReviewList = currentWord.inReviewList;

  // Logic to play audio
  const triggerAudio = async () => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
    // Use Gemini TTS for high quality
    await playGeminiTTS(currentWord.term);
    setIsPlayingAudio(false);
  };

  // Keyboard navigation
  const handleNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % words.length);
    setIsFlipped(false);
  }, [words.length]);

  const handlePrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + words.length) % words.length);
    setIsFlipped(false);
  }, [words.length]);

  const handleFlip = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  const handleToggleReview = useCallback(() => {
      if (onToggleReviewList) {
          onToggleReviewList(currentWord.id);
      }
  }, [currentWord, onToggleReviewList]);

  // Wrap triggerAudio in useCallback to use in useEffect
  const handlePlayAudio = useCallback(() => {
    triggerAudio();
  }, [currentWord, isPlayingAudio]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
          handleNext();
          break;
        case 'ArrowLeft':
          handlePrev();
          break;
        case ' ':
          e.preventDefault();
          handleFlip();
          break;
        case 'Enter':
          e.preventDefault();
          handlePlayAudio();
          break;
        case 'Escape':
          onExit();
          break;
        case 's': // Shortcut for 'Star' / 'Save' to review list
        case 'S':
          handleToggleReview();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, handleFlip, handlePlayAudio, handleToggleReview, onExit]);


  // Wrapper for click events
  const onAudioClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerAudio();
  };

  const onReviewToggleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      handleToggleReview();
  }

  const renderAudioButton = () => (
    <button 
        onClick={onAudioClick}
        disabled={isPlayingAudio}
        className="mt-8 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-full p-4 transition-colors shadow-sm"
        title="播放读音 (Enter)"
    >
        {isPlayingAudio ? <Sparkles className="w-8 h-8 animate-spin" /> : <Volume2 className="w-8 h-8" />}
    </button>
  );

  return (
    <div className="max-w-2xl mx-auto p-6 h-full flex flex-col justify-center">
      <div className="flex justify-between items-center mb-4">
        <button onClick={onExit} className="text-gray-500 font-bold hover:text-gray-700">← 退出学习</button>
        <div className="text-gray-400 font-bold">{index + 1} / {words.length}</div>
      </div>

      {/* Mode Toggle */}
      <div className="bg-gray-200 p-1 rounded-xl flex text-sm font-bold mb-6 w-full max-w-xs mx-auto">
          <button
            onClick={() => setStudyMode('EN_ZH')}
            className={`flex-1 py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 ${studyMode === 'EN_ZH' ? 'bg-white shadow-sm text-joy-blue' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <span>英</span>
            <ArrowLeftRight className="w-3 h-3" />
            <span>中</span>
          </button>
          <button
            onClick={() => setStudyMode('ZH_EN')}
            className={`flex-1 py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 ${studyMode === 'ZH_EN' ? 'bg-white shadow-sm text-joy-blue' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <span>中</span>
            <ArrowLeftRight className="w-3 h-3" />
            <span>英</span>
          </button>
      </div>

      <div 
        className="relative w-full aspect-[4/3] cursor-pointer perspective-1000 group"
        onClick={handleFlip}
      >
        <div 
            className="relative w-full h-full text-center transition-transform duration-700 transform-style-3d shadow-2xl rounded-3xl"
            style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)', transformStyle: 'preserve-3d' }}
        >
            {/* Common Review Button (Star) */}
            <div 
                className="absolute top-4 right-4 z-20 backface-hidden"
                style={{ backfaceVisibility: 'hidden' }}
            >
                <button 
                    onClick={onReviewToggleClick}
                    className={`p-3 rounded-full transition-all duration-300 shadow-sm border-2 ${isInReviewList ? 'bg-yellow-100 text-yellow-500 border-yellow-200 scale-110' : 'bg-gray-50 text-gray-300 border-gray-100 hover:text-gray-400'}`}
                    title={isInReviewList ? "移出生词本 (S)" : "加入生词本 (S)"}
                >
                    <Star className={`w-6 h-6 ${isInReviewList ? 'fill-current' : ''}`} />
                </button>
            </div>

            {/* Front Side */}
            <div className="absolute w-full h-full bg-white rounded-3xl backface-hidden flex flex-col items-center justify-center p-10 border-b-8 border-joy-yellow" style={{ backfaceVisibility: 'hidden' }}>
                {studyMode === 'EN_ZH' ? (
                  // EN -> ZH Mode: Front is English
                  <>
                    <h2 className="text-5xl sm:text-6xl font-bold text-gray-800 mb-6 break-words max-w-full">{currentWord.term}</h2>
                    <p className="text-gray-400 text-sm absolute bottom-8">点击或按空格查看中文</p>
                    {renderAudioButton()}
                  </>
                ) : (
                  // ZH -> EN Mode: Front is Chinese
                  <>
                     <h2 className="text-5xl sm:text-6xl font-bold text-gray-800 mb-6 break-words max-w-full">{currentWord.definition}</h2>
                     <p className="text-gray-400 text-sm absolute bottom-8">点击或按空格查看英文</p>
                  </>
                )}
            </div>

            {/* Back Side */}
            <div 
                className="absolute w-full h-full bg-joy-blue text-white rounded-3xl backface-hidden flex flex-col items-center justify-center p-10 border-b-8 border-blue-700" 
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
                 <div className="absolute top-4 right-4 z-20">
                     {/* Back side star button (mirrored layout issue handled by separate instance or CSS) */}
                      <button 
                        onClick={onReviewToggleClick}
                        className={`p-3 rounded-full transition-all duration-300 shadow-sm border-2 ${isInReviewList ? 'bg-yellow-100 text-yellow-500 border-yellow-200 scale-110' : 'bg-white/10 text-white/50 border-transparent hover:bg-white/20'}`}
                        title={isInReviewList ? "移出生词本 (S)" : "加入生词本 (S)"}
                    >
                        <Star className={`w-6 h-6 ${isInReviewList ? 'fill-current' : ''}`} />
                    </button>
                 </div>

                {studyMode === 'EN_ZH' ? (
                   // EN -> ZH Mode: Back is Chinese
                   <h2 className="text-5xl sm:text-6xl font-bold break-words max-w-full">{currentWord.definition}</h2>
                ) : (
                   // ZH -> EN Mode: Back is English
                   <>
                      <h2 className="text-5xl sm:text-6xl font-bold mb-6 break-words max-w-full">{currentWord.term}</h2>
                      {/* White button on blue background */}
                      <button 
                        onClick={onAudioClick}
                        disabled={isPlayingAudio}
                        className="mt-4 bg-white/20 hover:bg-white/30 text-white rounded-full p-4 transition-colors"
                        title="播放读音 (Enter)"
                      >
                        {isPlayingAudio ? <Sparkles className="w-8 h-8 animate-spin" /> : <Volume2 className="w-8 h-8" />}
                      </button>
                   </>
                )}
            </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-8 px-4">
        <button onClick={handlePrev} className="p-4 bg-white rounded-full shadow-lg hover:bg-gray-50 active:scale-95 transition-transform border-2 border-transparent hover:border-joy-blue" title="上一个 (←)">
            <ChevronLeft className="w-8 h-8 text-gray-600" />
        </button>
        
        <div className="text-xs text-gray-400 flex flex-col items-center justify-center font-medium gap-1">
          <div className="flex gap-4">
            <span className="bg-gray-100 px-2 py-1 rounded">←/→ 切换</span>
            <span className="bg-gray-100 px-2 py-1 rounded">空格翻牌</span>
            <span className="bg-gray-100 px-2 py-1 rounded">S键 生词本</span>
          </div>
        </div>

        <button onClick={handleNext} className="p-4 bg-joy-yellow rounded-full shadow-lg hover:bg-yellow-400 text-yellow-900 active:scale-95 transition-transform border-b-4 border-yellow-600" title="下一个 (→)">
            <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default Flashcards;