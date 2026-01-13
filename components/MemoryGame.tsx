import React, { useState, useEffect } from 'react';
import { Word, MemoryCard, MemoryCardType } from '../types';
import { Volume2, RefreshCw, Trophy } from 'lucide-react';

interface MemoryGameProps {
  words: Word[];
  onExit: () => void;
}

const MemoryGame: React.FC<MemoryGameProps> = ({ words, onExit }) => {
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<MemoryCard[]>([]);
  const [matchedCount, setMatchedCount] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [difficulty, setDifficulty] = useState<'EASY' | 'HARD'>('EASY'); // Easy = 6 pairs, Hard = 12 pairs

  const speak = (text: string) => {
    // Check if the text contains Chinese characters
    const isChinese = /[\u4e00-\u9fa5]/.test(text);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isChinese ? 'zh-CN' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const initializeGame = () => {
    // Select subset of words based on difficulty
    const count = difficulty === 'EASY' ? 6 : 10;
    // Shuffle words first to get random selection
    const shuffledWords = [...words].sort(() => 0.5 - Math.random()).slice(0, count);

    const gameCards: MemoryCard[] = [];
    shuffledWords.forEach(word => {
      // Card 1: The English Term
      gameCards.push({
        id: crypto.randomUUID(),
        wordId: word.id,
        content: word.term,
        type: MemoryCardType.TERM,
        isFlipped: false,
        isMatched: false
      });
      // Card 2: The Chinese Definition
      gameCards.push({
        id: crypto.randomUUID(),
        wordId: word.id,
        content: word.definition,
        type: MemoryCardType.DEFINITION,
        isFlipped: false,
        isMatched: false
      });
    });

    // Shuffle cards
    setCards(gameCards.sort(() => 0.5 - Math.random()));
    setFlippedCards([]);
    setMatchedCount(0);
    setGameWon(false);
  };

  useEffect(() => {
    initializeGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, difficulty]);

  const handleCardClick = (card: MemoryCard) => {
    // Prevent clicking if 2 cards already flipped or card is matched/flipped
    if (flippedCards.length >= 2 || card.isFlipped || card.isMatched) return;

    // Play sound immediately if it's an English word
    if (card.type === MemoryCardType.TERM) {
      speak(card.content);
    }

    const newCards = cards.map(c => c.id === card.id ? { ...c, isFlipped: true } : c);
    setCards(newCards);

    const newFlipped = [...flippedCards, card];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      checkForMatch(newFlipped, newCards);
    }
  };

  const checkForMatch = (currentFlipped: MemoryCard[], currentCards: MemoryCard[]) => {
    const [card1, card2] = currentFlipped;
    const isMatch = card1.wordId === card2.wordId;

    if (isMatch) {
      // Update matched status
      const matchedCards = currentCards.map(c => 
        (c.id === card1.id || c.id === card2.id) 
          ? { ...c, isMatched: true, isFlipped: true } 
          : c
      );
      setCards(matchedCards);
      setFlippedCards([]);
      setMatchedCount(prev => {
        const newCount = prev + 1;
        if (newCount === cards.length / 2) setGameWon(true);
        return newCount;
      });
      
      // Success sound effect (simple tone)
      const audio = new AudioContext();
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, audio.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1000, audio.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audio.currentTime + 0.5);
      osc.start();
      osc.stop(audio.currentTime + 0.5);

    } else {
      // No match, flip back after delay
      setTimeout(() => {
        const resetCards = currentCards.map(c => 
          (c.id === card1.id || c.id === card2.id) 
            ? { ...c, isFlipped: false } 
            : c
        );
        setCards(resetCards);
        setFlippedCards([]);
      }, 1000);
    }
  };

  if (words.length < 4) {
    return (
      <div className="text-center p-10">
        <h2 className="text-2xl font-bold text-gray-600">单词太少啦！</h2>
        <p className="mb-4">请至少输入4个单词再开始游戏。</p>
        <button onClick={onExit} className="bg-joy-blue text-white px-6 py-2 rounded-xl">返回添加</button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 flex flex-col h-full">
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-2xl shadow-sm border-2 border-joy-green">
        <div className="flex items-center gap-4">
            <button onClick={onExit} className="text-gray-500 hover:text-gray-700 font-bold">← 返回</button>
            <h2 className="text-2xl font-bold text-joy-green">翻翻乐</h2>
        </div>
        
        <div className="flex gap-2">
           <button 
            onClick={() => setDifficulty('EASY')}
            className={`px-4 py-2 rounded-full font-bold text-sm ${difficulty === 'EASY' ? 'bg-green-100 text-green-700 ring-2 ring-green-300' : 'bg-gray-100 text-gray-400'}`}
           >
             简单 (6对)
           </button>
           <button 
            onClick={() => setDifficulty('HARD')}
            className={`px-4 py-2 rounded-full font-bold text-sm ${difficulty === 'HARD' ? 'bg-red-100 text-red-700 ring-2 ring-red-300' : 'bg-gray-100 text-gray-400'}`}
           >
             困难 (10对)
           </button>
        </div>

        <button 
          onClick={initializeGame} 
          className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>

      {gameWon ? (
        <div className="flex flex-col items-center justify-center flex-grow bg-white/50 rounded-3xl p-10 animate-bounce">
            <Trophy className="w-32 h-32 text-joy-yellow mb-6" />
            <h1 className="text-4xl font-bold text-joy-blue mb-4">太棒了！</h1>
            <p className="text-xl text-gray-600 mb-8">你完成了所有配对！</p>
            <button 
                onClick={initializeGame}
                className="bg-joy-green text-white text-xl font-bold px-10 py-4 rounded-2xl shadow-lg hover:bg-green-500 transition-colors"
            >
                再玩一次
            </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 mx-auto w-full max-w-4xl">
          {cards.map(card => (
            <div 
              key={card.id} 
              className="relative w-full aspect-[3/4] cursor-pointer group perspective-1000"
              onClick={() => handleCardClick(card)}
            >
              <div className={`w-full h-full relative text-center transition-transform duration-500 transform-style-3d ${card.isFlipped ? 'rotate-y-180' : ''}`} style={{ transformStyle: 'preserve-3d', transform: card.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                
                {/* Back of Card (Hidden) */}
                <div className="absolute w-full h-full bg-white border-4 border-white rounded-xl shadow-md backface-hidden flex items-center justify-center bg-joy-pattern" style={{ backfaceVisibility: 'hidden', backgroundImage: 'linear-gradient(135deg, #4D96FF 25%, #6BCB77 25%, #6BCB77 50%, #FFD93D 50%, #FFD93D 75%, #FF6B6B 75%, #FF6B6B 100%)', backgroundSize: '20px 20px' }}>
                    <div className="w-8 h-8 rounded-full bg-white/30 backdrop-blur-sm"></div>
                </div>

                {/* Front of Card (Visible content) */}
                <div 
                  className={`absolute w-full h-full bg-white border-4 rounded-xl shadow-xl backface-hidden flex flex-col items-center justify-center p-2
                    ${card.isMatched ? 'border-joy-green bg-green-50' : 'border-joy-blue'}
                  `}
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <span className={`font-bold select-none ${card.content.length > 8 ? 'text-sm' : 'text-lg sm:text-xl'}`}>
                    {card.content}
                  </span>
                  
                  {card.type === MemoryCardType.TERM && (
                    <Volume2 className="w-4 h-4 text-gray-400 mt-2 opacity-50" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MemoryGame;