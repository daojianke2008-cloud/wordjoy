import React, { useState, useEffect } from 'react';
import WordInput from './components/WordInput';
import MemoryGame from './components/MemoryGame';
import SpellingGame from './components/SpellingGame';
import Flashcards from './components/Flashcards';
import QuizGame from './components/QuizGame';
import ReviewGarden from './components/ReviewGarden';
import { Word, GameMode } from './types';
import { Gamepad2, GraduationCap, LayoutGrid, Trophy, Trash2, BookMarked } from 'lucide-react';

const App: React.FC = () => {
  const [words, setWords] = useState<Word[]>([]);
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.INPUT);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const [reviewListWords, setReviewListWords] = useState<Word[]>([]);

  // Update filtered review list whenever main words change
  useEffect(() => {
    setReviewListWords(words.filter(w => w.inReviewList));
  }, [words]);

  const handleSaveWords = (newWords: Word[]) => {
    setWords(prev => [...prev, ...newWords]);
  };

  const handleUpdateWord = (updatedWord: Word) => {
    setWords(prev => prev.map(w => w.id === updatedWord.id ? updatedWord : w));
  };
  
  // New handler for partial updates (specifically for ReviewGarden)
  const handlePartialUpdateWord = (wordId: string, updates: Partial<Word>) => {
      setWords(prev => prev.map(w => w.id === wordId ? { ...w, ...updates } : w));
  };

  const toggleReviewList = (wordId: string) => {
      setWords(prev => prev.map(w => {
          if (w.id === wordId) {
              return { ...w, inReviewList: !w.inReviewList };
          }
          return w;
      }));
  };

  const confirmClearWords = () => {
    setWords([]);
    setGameMode(GameMode.INPUT);
    setIsConfirmingClear(false);
  };

  const renderContent = () => {
    switch (gameMode) {
      case GameMode.MEMORY:
        return <MemoryGame words={words} onExit={() => setGameMode(GameMode.INPUT)} />;
      case GameMode.SPELLING:
        return <SpellingGame words={words} onExit={() => setGameMode(GameMode.INPUT)} />;
      case GameMode.FLASHCARDS:
        return <Flashcards words={words} onToggleReviewList={toggleReviewList} onExit={() => setGameMode(GameMode.INPUT)} />;
      case GameMode.QUIZ:
        return <QuizGame words={words} onExit={() => setGameMode(GameMode.INPUT)} />;
      case GameMode.REVIEW:
        return <ReviewGarden words={reviewListWords} onUpdateWord={handlePartialUpdateWord} onExit={() => setGameMode(GameMode.INPUT)} />;
      case GameMode.INPUT:
      default:
        return (
          <div className="space-y-8 pb-20">
            <div className="text-center py-10 bg-gradient-to-r from-joy-blue to-blue-400 text-white rounded-b-[3rem] shadow-lg mb-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <h1 className="text-5xl font-extrabold tracking-tight mb-2 relative z-10">WordJoy 单词乐园</h1>
              <p className="text-xl opacity-90 relative z-10">快乐记单词，天天有进步！</p>
            </div>

            <WordInput onSave={handleSaveWords} />

            {words.length > 0 && (
              <div className="max-w-4xl mx-auto px-6 animate-fadeIn">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-700 flex items-center gap-2">
                        <span>我的词库</span>
                        <span className="bg-joy-blue text-white text-xs px-2 py-1 rounded-full">{words.length}</span>
                    </h2>
                    
                    {isConfirmingClear ? (
                        <div className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-full shadow-sm border border-red-100">
                            <span className="text-xs text-red-500 font-bold">确定要清空吗?</span>
                            <button 
                                onClick={confirmClearWords}
                                className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded-full font-bold transition-colors shadow-sm"
                            >
                                是
                            </button>
                            <button 
                                onClick={() => setIsConfirmingClear(false)}
                                className="text-gray-500 hover:text-gray-700 text-xs px-2 font-bold"
                            >
                                否
                            </button>
                        </div>
                    ) : (
                        <button 
                            onClick={() => setIsConfirmingClear(true)} 
                            className="text-red-400 text-sm hover:text-red-600 hover:bg-red-50 px-3 py-1 rounded-full transition-colors flex items-center gap-1.5"
                        >
                            <Trash2 className="w-4 h-4" />
                            清空
                        </button>
                    )}
                 </div>

                 {/* Review Notebook CTA */}
                 <div className="mb-10">
                    <button
                        onClick={() => {
                            if (reviewListWords.length > 0) setGameMode(GameMode.REVIEW);
                        }}
                        disabled={reviewListWords.length === 0}
                        className={`w-full relative overflow-hidden rounded-3xl shadow-lg border-b-8 transition-all duration-300 group
                            ${reviewListWords.length > 0 
                                ? 'bg-gradient-to-br from-yellow-100 to-joy-yellow border-yellow-500 hover:-translate-y-1 hover:shadow-xl cursor-pointer' 
                                : 'bg-gray-100 border-gray-300 cursor-default opacity-80'
                            }
                        `}
                    >
                        <div className="p-8 flex items-center justify-between relative z-10">
                            <div className="text-left">
                                <h3 className={`text-2xl font-black mb-1 ${reviewListWords.length > 0 ? 'text-yellow-900' : 'text-gray-400'}`}>
                                    生词本 (重点复习)
                                </h3>
                                <p className={`font-medium ${reviewListWords.length > 0 ? 'text-yellow-800' : 'text-gray-400'}`}>
                                    {reviewListWords.length > 0 
                                        ? `⭐ 还有 ${reviewListWords.length} 个难记的单词，点击复习！` 
                                        : '还没有添加生词哦，在“学习卡片”里点击星星⭐添加。'
                                    }
                                </p>
                            </div>
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${reviewListWords.length > 0 ? 'bg-white/40' : 'bg-gray-200'}`}>
                                <BookMarked className={`w-8 h-8 ${reviewListWords.length > 0 ? 'text-yellow-800' : 'text-gray-400'}`} />
                            </div>
                        </div>
                    </button>
                 </div>
                 
                 {/* Word List Preview with Review Indicators */}
                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
                   {words.slice(-6).map(w => (
                     <div key={w.id} className={`p-3 rounded-xl shadow-sm border flex justify-between items-center relative overflow-hidden ${w.inReviewList ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-100'}`}>
                       <div className="flex-1 min-w-0">
                           <div className="font-bold truncate text-gray-800">{w.term}</div>
                           <div className="text-xs text-gray-500 truncate">{w.definition}</div>
                       </div>
                       {/* Review Indicator */}
                       {w.inReviewList && (
                           <div className="ml-2 text-yellow-500">
                               <BookMarked className="w-4 h-4 fill-current" />
                           </div>
                       )}
                     </div>
                   ))}
                   {words.length > 6 && <div className="text-gray-400 p-3 flex items-center justify-center text-sm font-bold">...还有 {words.length - 6} 个</div>}
                 </div>

                 <h3 className="text-xl font-bold text-gray-700 mb-4">选择游戏模式</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <button 
                        onClick={() => setGameMode(GameMode.FLASHCARDS)}
                        className="bg-white p-6 rounded-2xl shadow-lg border-b-8 border-joy-yellow hover:-translate-y-1 transition-transform flex flex-col items-center gap-4 group"
                    >
                        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center group-hover:bg-joy-yellow transition-colors">
                            <GraduationCap className="w-8 h-8 text-yellow-600 group-hover:text-white" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-gray-800">学习卡片</h3>
                            <p className="text-gray-500 text-sm">听音认词，翻卡学习</p>
                        </div>
                    </button>

                    <button 
                        onClick={() => setGameMode(GameMode.MEMORY)}
                        className="bg-white p-6 rounded-2xl shadow-lg border-b-8 border-joy-green hover:-translate-y-1 transition-transform flex flex-col items-center gap-4 group"
                    >
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-joy-green transition-colors">
                            <LayoutGrid className="w-8 h-8 text-green-600 group-hover:text-white" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-gray-800">翻牌记忆</h3>
                            <p className="text-gray-500 text-sm">考验记忆力的连连看</p>
                        </div>
                    </button>
                    
                    <button 
                        onClick={() => setGameMode(GameMode.QUIZ)}
                        className="bg-white p-6 rounded-2xl shadow-lg border-b-8 border-blue-400 hover:-translate-y-1 transition-transform flex flex-col items-center gap-4 group"
                    >
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-400 transition-colors">
                            <Trophy className="w-8 h-8 text-blue-600 group-hover:text-white" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-gray-800">蛋仔冲关</h3>
                            <p className="text-gray-500 text-sm">答题闯关，赢取金币</p>
                        </div>
                    </button>

                    <button 
                        onClick={() => setGameMode(GameMode.SPELLING)}
                        className="bg-white p-6 rounded-2xl shadow-lg border-b-8 border-joy-red hover:-translate-y-1 transition-transform flex flex-col items-center gap-4 group"
                    >
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center group-hover:bg-joy-red transition-colors">
                            <Gamepad2 className="w-8 h-8 text-red-600 group-hover:text-white" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-gray-800">单词拼写</h3>
                            <p className="text-gray-500 text-sm">听音写词大挑战</p>
                        </div>
                    </button>
                 </div>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-joy-bg">
      {renderContent()}
    </div>
  );
};

export default App;