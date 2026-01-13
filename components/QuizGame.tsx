import React, { useState, useEffect, useRef } from 'react';
import { Word } from '../types';
import { Egg, Trophy, Star, ShieldAlert, Zap, Timer, RefreshCw } from 'lucide-react';

interface QuizGameProps {
  words: Word[];
  onExit: () => void;
}

interface Question {
  targetWord: Word;
  type: 'EN_TO_CN' | 'CN_TO_EN';
  options: Word[]; // 4 options including target
  correctIndex: number;
}

const QuizGame: React.FC<QuizGameProps> = ({ words, onExit }) => {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAME_OVER' | 'VICTORY'>('START');
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [combo, setCombo] = useState(0);

  // Sound effects helper
  const playSound = (type: 'correct' | 'wrong' | 'win' | 'start') => {
    const audio = new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.connect(gain);
    gain.connect(audio.destination);

    const now = audio.currentTime;

    if (type === 'correct') {
      // Coin sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, now);
      osc.frequency.exponentialRampToValueAtTime(2000, now + 0.1);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'wrong') {
      // Bonk sound
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.3);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'start') {
      // Whistle
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.linearRampToValueAtTime(1500, now + 0.5);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === 'win') {
      // Fanfare
      osc.type = 'square';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.setValueAtTime(600, now + 0.2);
      osc.frequency.setValueAtTime(1000, now + 0.4);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0, now + 1);
      osc.start(now);
      osc.stop(now + 1);
    }
  };

  // Game Logic
  const startGame = () => {
    setGameState('PLAYING');
    setLives(3);
    setScore(0);
    setCurrentQIndex(0);
    setCombo(0);
    generateNextQuestion(0);
    playSound('start');
  };

  const generateNextQuestion = (index: number) => {
    if (index >= words.length) {
      setGameState('VICTORY');
      playSound('win');
      return;
    }

    const target = words[index];
    // Pick 3 distractors
    const otherWords = words.filter(w => w.id !== target.id);
    const distractors = otherWords.sort(() => 0.5 - Math.random()).slice(0, 3);
    
    // Combine and shuffle
    const options = [target, ...distractors].sort(() => 0.5 - Math.random());
    const correctIndex = options.findIndex(o => o.id === target.id);
    const type = Math.random() > 0.5 ? 'EN_TO_CN' : 'CN_TO_EN';

    setCurrentQuestion({
      targetWord: target,
      type,
      options,
      correctIndex
    });
    setSelectedOption(null);
    setIsCorrect(null);
  };

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null || !currentQuestion) return; // Prevent double click

    setSelectedOption(index);
    const correct = index === currentQuestion.correctIndex;
    setIsCorrect(correct);

    if (correct) {
      setScore(s => s + 100 + (combo * 10));
      setCombo(c => c + 1);
      playSound('correct');
      // Speak the English word regardless of direction
      const utter = new SpeechSynthesisUtterance(currentQuestion.targetWord.term);
      utter.lang = 'en-US';
      window.speechSynthesis.speak(utter);
    } else {
      setLives(l => {
        const newLives = l - 1;
        if (newLives <= 0) {
           setTimeout(() => setGameState('GAME_OVER'), 1000);
        }
        return newLives;
      });
      setCombo(0);
      playSound('wrong');
    }

    // Next question delay
    if (lives > 0 || correct) {
      setTimeout(() => {
        if (!correct && lives <= 1) return; // Don't advance if game over logic triggered
        const nextIndex = currentQIndex + 1;
        setCurrentQIndex(nextIndex);
        generateNextQuestion(nextIndex);
      }, 1500);
    }
  };

  if (words.length < 4) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="bg-yellow-100 p-6 rounded-full mb-4">
           <ShieldAlert className="w-12 h-12 text-yellow-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">蛋仔提示</h2>
        <p className="text-gray-500 mb-6">关卡需要至少4个单词才能开启哦！</p>
        <button onClick={onExit} className="bg-joy-blue text-white px-8 py-3 rounded-2xl font-bold shadow-lg">返回添加单词</button>
      </div>
    );
  }

  // --- RENDERERS ---

  if (gameState === 'START') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 animate-fadeIn">
         <div className="relative mb-10">
            <div className="absolute -top-10 -left-10 w-20 h-20 bg-joy-yellow rounded-full blur-xl opacity-50 animate-pulse"></div>
            <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-joy-blue rounded-full blur-xl opacity-50 animate-pulse delay-700"></div>
            <div className="bg-white p-8 rounded-[3rem] shadow-2xl border-b-8 border-joy-yellow flex flex-col items-center transform rotate-2 hover:rotate-0 transition-transform duration-500">
                <Egg className="w-24 h-24 text-joy-yellow mb-4 animate-bounce" strokeWidth={2.5} />
                <h1 className="text-4xl font-extrabold text-gray-800 mb-2 tracking-tight">蛋仔英语冲关</h1>
                <p className="text-gray-500 font-bold">Eggy English Dash</p>
            </div>
         </div>

         <div className="space-y-4 w-full max-w-sm">
             <div className="bg-white/80 p-4 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="bg-red-100 p-2 rounded-full"><Zap className="w-5 h-5 text-red-500"/></div>
                <div className="text-left">
                    <p className="font-bold text-gray-700">极速挑战</p>
                    <p className="text-xs text-gray-500">快速选出正确答案，不要犹豫！</p>
                </div>
             </div>
             <div className="bg-white/80 p-4 rounded-2xl flex items-center gap-4 shadow-sm">
                <div className="bg-green-100 p-2 rounded-full"><ShieldAlert className="w-5 h-5 text-green-500"/></div>
                <div className="text-left">
                    <p className="font-bold text-gray-700">小心陷阱</p>
                    <p className="text-xs text-gray-500">只有3次机会，答错会扣除爱心哦。</p>
                </div>
             </div>
         </div>

         <button 
            onClick={startGame}
            className="mt-12 bg-gradient-to-r from-joy-blue to-blue-400 hover:to-blue-500 text-white text-2xl font-black px-12 py-5 rounded-full shadow-xl transform transition-all hover:scale-110 active:scale-95 border-b-8 border-blue-700 flex items-center gap-3"
         >
            GO! 开始冲刺
         </button>
      </div>
    );
  }

  if (gameState === 'VICTORY') {
      return (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center animate-fadeIn">
              <Trophy className="w-40 h-40 text-joy-yellow drop-shadow-lg mb-6 animate-bounce" />
              <h1 className="text-5xl font-black text-joy-blue mb-2">夺冠啦!</h1>
              <p className="text-xl text-gray-600 font-bold mb-8">太厉害了，蛋仔为你欢呼！</p>
              
              <div className="bg-white p-6 rounded-3xl shadow-lg border-4 border-joy-yellow w-full max-w-sm mb-8">
                  <div className="flex justify-between items-center border-b-2 border-gray-100 pb-4 mb-4">
                      <span className="text-gray-500 font-bold">最终得分</span>
                      <span className="text-3xl font-black text-joy-yellow">{score}</span>
                  </div>
                  <div className="flex justify-between items-center">
                      <span className="text-gray-500 font-bold">剩余爱心</span>
                      <div className="flex gap-1">
                          {[...Array(lives)].map((_, i) => <Egg key={i} className="w-6 h-6 text-joy-red fill-current" />)}
                      </div>
                  </div>
              </div>

              <div className="flex gap-4">
                  <button onClick={onExit} className="px-8 py-3 rounded-2xl font-bold text-gray-500 hover:bg-gray-100">退出</button>
                  <button onClick={startGame} className="bg-joy-green text-white px-8 py-3 rounded-2xl font-bold shadow-lg border-b-4 border-green-600 active:translate-y-1">再玩一次</button>
              </div>
          </div>
      )
  }

  if (gameState === 'GAME_OVER') {
    return (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center animate-fadeIn">
            <div className="bg-gray-200 p-6 rounded-full mb-6">
                <ShieldAlert className="w-20 h-20 text-gray-500" />
            </div>
            <h1 className="text-4xl font-black text-gray-700 mb-2">淘汰了...</h1>
            <p className="text-lg text-gray-500 font-bold mb-8">别灰心，整理装备再出发！</p>
            
            <div className="text-2xl font-bold text-joy-blue mb-10">
                得分: {score}
            </div>

            <div className="flex gap-4">
                <button onClick={onExit} className="px-8 py-3 rounded-2xl font-bold text-gray-500 hover:bg-gray-100">返回</button>
                <button onClick={startGame} className="bg-joy-blue text-white px-8 py-3 rounded-2xl font-bold shadow-lg border-b-4 border-blue-700 active:translate-y-1">重新挑战</button>
            </div>
        </div>
    )
  }

  // PLAYING STATE
  return (
    <div className="max-w-3xl mx-auto p-4 flex flex-col h-full">
      {/* HEADER: Score & Lives */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border-2 border-gray-100 flex justify-between items-center mb-6">
         <div className="flex items-center gap-2">
            <button onClick={onExit} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 font-bold">
                ✕
            </button>
            <div className="bg-yellow-100 px-4 py-1 rounded-full flex items-center gap-2 text-yellow-700 font-bold border border-yellow-200">
                <Star className="w-4 h-4 fill-current" />
                <span>{score}</span>
            </div>
         </div>

         {/* Progress Bar (Egg Track) */}
         <div className="flex-1 mx-4 relative h-4 bg-gray-200 rounded-full overflow-hidden">
             <div 
                className="absolute top-0 left-0 h-full bg-joy-green transition-all duration-500 ease-out"
                style={{ width: `${((currentQIndex) / words.length) * 100}%` }}
             ></div>
         </div>
         
         <div className="flex gap-1">
             {[...Array(3)].map((_, i) => (
                 <Egg 
                    key={i} 
                    className={`w-6 h-6 transition-all ${i < lives ? 'text-joy-red fill-current animate-pulse' : 'text-gray-200'}`} 
                 />
             ))}
         </div>
      </div>

      {/* QUESTION CARD */}
      <div className="flex-1 flex flex-col justify-center">
          <div className="relative mb-8 text-center perspective-1000">
              <div className="inline-block bg-white border-4 border-joy-blue rounded-[2rem] px-10 py-12 shadow-[0_10px_0_0_rgba(77,150,255,0.2)] transform hover:-translate-y-2 transition-transform duration-300">
                 <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-joy-blue text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Target
                 </span>
                 <h2 className="text-4xl sm:text-5xl font-black text-gray-800 break-words max-w-full">
                     {currentQuestion?.type === 'EN_TO_CN' ? currentQuestion?.targetWord.term : currentQuestion?.targetWord.definition}
                 </h2>
              </div>
          </div>

          {/* OPTIONS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentQuestion?.options.map((option, idx) => {
                  let buttonStyle = "bg-white text-gray-700 hover:bg-gray-50 border-gray-200"; // Default
                  const isSelected = selectedOption === idx;
                  const isAnswerCorrect = idx === currentQuestion?.correctIndex;

                  if (selectedOption !== null) {
                      if (isAnswerCorrect) {
                          buttonStyle = "bg-green-100 border-green-500 text-green-800";
                      } else if (isSelected && !isAnswerCorrect) {
                          buttonStyle = "bg-red-100 border-red-500 text-red-800 shake-animation";
                      } else {
                          buttonStyle = "bg-gray-100 text-gray-400 border-transparent opacity-50";
                      }
                  }

                  return (
                      <button
                        key={idx}
                        onClick={() => handleOptionClick(idx)}
                        disabled={selectedOption !== null}
                        className={`
                            relative py-6 px-4 rounded-2xl font-bold text-xl border-b-8 transition-all duration-200 active:scale-95 active:border-b-0 translate-y-0
                            ${buttonStyle}
                            ${selectedOption === null ? 'border-gray-300 hover:border-joy-blue hover:text-joy-blue' : ''}
                        `}
                      >
                         {/* Option Label (A, B, C, D) */}
                         <div className={`
                             absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-sm
                             ${isSelected || (selectedOption !== null && isAnswerCorrect) ? 'bg-white/30' : 'bg-gray-200 text-gray-500'}
                         `}>
                             {String.fromCharCode(65 + idx)}
                         </div>

                         {currentQuestion?.type === 'EN_TO_CN' ? option.definition : option.term}
                      </button>
                  )
              })}
          </div>
      </div>
      
      {/* Combo Indicator */}
      {combo > 1 && (
          <div className="absolute bottom-10 right-4 animate-bounce text-right pointer-events-none">
              <div className="text-4xl font-black text-joy-yellow italic stroke-2 text-shadow">
                  {combo} COMBO!
              </div>
              <div className="text-sm text-yellow-600 font-bold">加速冲刺中!</div>
          </div>
      )}

      <style>{`
        .shake-animation {
            animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes shake {
            10%, 90% { transform: translate3d(-1px, 0, 0); }
            20%, 80% { transform: translate3d(2px, 0, 0); }
            30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
            40%, 60% { transform: translate3d(4px, 0, 0); }
        }
        .text-shadow {
            text-shadow: 2px 2px 0px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
};

export default QuizGame;