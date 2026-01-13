import React, { useState, useEffect } from 'react';
import { Word } from '../types';
import { playGeminiTTS } from '../services/geminiService';
import { BookMarked, Sun, CheckCircle, Volume2, Sparkles } from 'lucide-react';

interface ReviewGardenProps {
  words: Word[]; // Only words in the review list
  onUpdateWord: (wordId: string, updates: Partial<Word>) => void;
  onExit: () => void;
}

const ReviewGarden: React.FC<ReviewGardenProps> = ({ words, onUpdateWord, onExit }) => {
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [completedSession, setCompletedSession] = useState(false);

  // If words list changes (e.g. item removed), keep index valid
  useEffect(() => {
    if (index >= words.length && words.length > 0) {
      setIndex(words.length - 1);
    }
  }, [words.length, index]);

  if (words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fadeIn">
        <Sun className="w-24 h-24 text-joy-yellow animate-spin-slow mb-6" />
        <h2 className="text-3xl font-bold text-gray-700 mb-2">生词本是空的！</h2>
        <p className="text-gray-500 mb-8 max-w-md">在“学习卡片”模式中，点击星星图标⭐即可将难记的单词加入这里。</p>
        <button onClick={onExit} className="bg-joy-blue text-white px-8 py-3 rounded-2xl font-bold shadow-lg">返回主页</button>
      </div>
    );
  }

  const currentWord = words[index];

  const handleAudio = async () => {
    if (isPlayingAudio || !currentWord) return;
    setIsPlayingAudio(true);
    await playGeminiTTS(currentWord.term);
    setIsPlayingAudio(false);
  };

  const handleNext = () => {
    if (index < words.length - 1) {
      setIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
        setCompletedSession(true);
    }
  };

  const handleRemoveFromList = () => {
      // Mark as removed from review list
      onUpdateWord(currentWord.id, { inReviewList: false });
      setShowAnswer(false);
      // Logic handled by useEffect: if list shrinks, index adjusts or component re-renders
  };

  if (completedSession) {
      return (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center animate-fadeIn">
            <BookMarked className="w-32 h-32 text-joy-blue mb-4" />
            <h1 className="text-4xl font-black text-joy-blue mb-2">复习完成！</h1>
            <p className="text-gray-500 mb-8">继续加油哦！</p>
            <button onClick={onExit} className="bg-joy-yellow text-yellow-900 px-10 py-4 rounded-2xl font-bold shadow-lg">
                返回
            </button>
        </div>
      )
  }

  // Safe check if currentWord is undefined (due to async state updates)
  if (!currentWord) return null;

  return (
    <div className="max-w-xl mx-auto p-6 h-full flex flex-col">
       {/* Header */}
       <div className="flex justify-between items-center mb-6">
           <button onClick={onExit} className="text-gray-400 hover:text-gray-600 font-bold">✕ 退出</button>
           <div className="bg-yellow-100 text-yellow-700 px-4 py-1 rounded-full font-bold flex items-center gap-2">
               <BookMarked className="w-4 h-4" />
               生词本: {index + 1} / {words.length}
           </div>
       </div>

       {/* Main Card */}
       <div className="flex-1 flex flex-col justify-center perspective-1000">
          <div className={`
              relative bg-white rounded-[2rem] shadow-xl border-b-8 border-joy-blue p-8 flex flex-col items-center justify-between min-h-[400px] transition-all duration-500
          `}>
             
             <div className="flex-1 flex flex-col justify-center items-center w-full">
                {/* Question Side (English) */}
                 <h2 className="text-5xl font-bold text-gray-800 mb-8 text-center break-words max-w-full">{currentWord.term}</h2>
                 
                 {/* Audio Button */}
                 <button 
                    onClick={handleAudio}
                    disabled={isPlayingAudio}
                    className="bg-blue-50 text-joy-blue p-4 rounded-full hover:bg-blue-100 transition-colors mb-8"
                 >
                    {isPlayingAudio ? <Sparkles className="w-8 h-8 animate-spin" /> : <Volume2 className="w-8 h-8" />}
                 </button>

                 {/* Reveal / Answer Section */}
                 {!showAnswer ? (
                     <div className="w-full mt-auto">
                        <button 
                            onClick={() => setShowAnswer(true)}
                            className="w-full bg-joy-yellow text-yellow-900 font-bold py-4 rounded-xl shadow-md hover:bg-yellow-400 transition-colors"
                        >
                            查看翻译
                        </button>
                     </div>
                 ) : (
                     <div className="w-full flex flex-col items-center animate-fadeIn mt-auto border-t-2 border-gray-100 pt-6">
                        <h3 className="text-3xl font-bold text-gray-700 mb-8">{currentWord.definition}</h3>

                        <div className="flex gap-4 w-full">
                            <button 
                                onClick={handleNext}
                                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-4 rounded-xl flex flex-col items-center justify-center gap-1 transition-transform active:scale-95"
                            >
                                <span>保留 (下个)</span>
                            </button>
                            <button 
                                onClick={handleRemoveFromList}
                                className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 font-bold py-4 rounded-xl flex flex-col items-center justify-center gap-1 transition-transform active:scale-95 border-b-4 border-green-200"
                            >
                                <CheckCircle className="w-6 h-6" />
                                <span>记住了 (移除)</span>
                            </button>
                        </div>
                     </div>
                 )}
             </div>
          </div>
       </div>
    </div>
  );
};

export default ReviewGarden;