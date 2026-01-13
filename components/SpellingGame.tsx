import React, { useState, useEffect, useRef } from 'react';
import { Word } from '../types';
import { Ear, HelpCircle, Check, X } from 'lucide-react';

interface SpellingGameProps {
  words: Word[];
  onExit: () => void;
}

const SpellingGame: React.FC<SpellingGameProps> = ({ words, onExit }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'NONE' | 'CORRECT' | 'WRONG'>('NONE');
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Shuffle words on mount
  const [gameWords, setGameWords] = useState<Word[]>([]);

  useEffect(() => {
    setGameWords([...words].sort(() => 0.5 - Math.random()));
  }, [words]);

  const currentWord = gameWords[currentWordIndex];

  const speak = () => {
    if (!currentWord) return;
    const utterance = new SpeechSynthesisUtterance(currentWord.term);
    utterance.lang = 'en-US';
    utterance.rate = 0.8; // Slightly slower for kids
    window.speechSynthesis.speak(utterance);
    inputRef.current?.focus();
  };

  useEffect(() => {
    if (currentWord) {
      setUserInput('');
      setFeedback('NONE');
      setShowHint(false);
      speak();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWordIndex, currentWord]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWord) return;

    if (userInput.toLowerCase().trim() === currentWord.term.toLowerCase()) {
      setFeedback('CORRECT');
      setStreak(s => s + 1);
      const audio = new AudioContext();
      // Happy chime
      const osc = audio.createOscillator();
      osc.frequency.setValueAtTime(600, audio.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audio.currentTime + 0.1);
      osc.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + 0.2);

      setTimeout(() => {
        if (currentWordIndex < gameWords.length - 1) {
          setCurrentWordIndex(prev => prev + 1);
        } else {
          // Restart loop
           setGameWords(prev => [...prev].sort(() => 0.5 - Math.random()));
           setCurrentWordIndex(0);
        }
      }, 1500);
    } else {
      setFeedback('WRONG');
      setStreak(0);
      // Error buzz
    }
  };

  if (!currentWord) return <div>Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto p-6 flex flex-col items-center">
      <div className="w-full flex justify-between items-center mb-8">
        <button onClick={onExit} className="text-gray-500 font-bold">退出</button>
        <div className="text-joy-yellow font-bold text-xl">连对: {streak} 🔥</div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl w-full p-8 text-center border-b-8 border-joy-blue">
        
        <div className="mb-6">
          <span className="bg-blue-100 text-blue-600 px-4 py-1 rounded-full text-sm font-bold">
            {currentWordIndex + 1} / {gameWords.length}
          </span>
        </div>

        <h2 className="text-4xl font-bold text-gray-800 mb-4">{currentWord.definition}</h2>

        <button 
          onClick={speak}
          className="bg-joy-yellow hover:bg-yellow-400 text-yellow-900 rounded-full p-4 mb-8 transition-transform transform active:scale-95 shadow-md"
        >
          <Ear className="w-8 h-8" />
        </button>

        <form onSubmit={handleSubmit} className="relative">
          <input
            ref={inputRef}
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className={`w-full text-center text-3xl font-bold tracking-widest p-4 rounded-xl border-4 outline-none transition-colors
              ${feedback === 'NONE' ? 'border-gray-200 focus:border-joy-blue' : ''}
              ${feedback === 'CORRECT' ? 'border-joy-green bg-green-50 text-joy-green' : ''}
              ${feedback === 'WRONG' ? 'border-joy-red bg-red-50 text-joy-red' : ''}
            `}
            placeholder="输入单词..."
            autoFocus
            autoComplete="off"
            spellCheck="false"
          />
          
          {feedback === 'CORRECT' && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-joy-green">
              <Check className="w-8 h-8" />
            </div>
          )}
           {feedback === 'WRONG' && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-joy-red">
              <X className="w-8 h-8" />
            </div>
          )}
        </form>

        {feedback === 'WRONG' && (
          <p className="mt-4 text-joy-red font-bold animate-pulse">再试一次！加油！</p>
        )}

        <div className="mt-8 flex justify-center gap-4">
          <button 
            type="button"
            onClick={() => setShowHint(true)}
            className="flex items-center gap-2 text-gray-400 hover:text-joy-blue text-sm font-bold"
          >
            <HelpCircle className="w-4 h-4" />
            {showHint ? currentWord.term[0] + ' _ _ ' + currentWord.term[currentWord.term.length-1] : '给我一点提示'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpellingGame;