import React, { useState } from 'react';
import { Word } from '../types';
import { generateWordsByTopic } from '../services/geminiService';
import { Wand2, BookOpen, Save, Loader2 } from 'lucide-react';

interface WordInputProps {
  onSave: (words: Word[]) => void;
}

const WordInput: React.FC<WordInputProps> = ({ onSave }) => {
  const [inputText, setInputText] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const parseInput = (): Word[] => {
    if (!inputText.trim()) return [];

    const lines = inputText.split('\n');
    const newWords: Word[] = [];

    lines.forEach(line => {
      const separatorRegex = /[-:：]/;
      const splitIndex = line.search(separatorRegex);

      if (splitIndex !== -1) {
        const term = line.substring(0, splitIndex).trim();
        const definition = line.substring(splitIndex + 1).trim();

        if (term && definition) {
          newWords.push({
            id: crypto.randomUUID(),
            term,
            definition,
            mastered: false,
            inReviewList: false
          });
        }
      }
    });
    return newWords;
  };

  const handleManualSave = () => {
    const newWords = parseInput();
    if (newWords.length === 0) {
      setError("无法识别单词，请确保使用 '单词-翻译' 的格式（例如：pick up - 捡起），每行一个。");
      return;
    }
    onSave(newWords);
    setInputText('');
    setError(null);
  };

  const handleAiGenerate = async () => {
    if (!topic.trim()) {
      setError("请输入一个主题，例如：动物、水果、交通工具");
      return;
    }
    
    setIsGenerating(true);
    setError(null);

    try {
      const words = await generateWordsByTopic(topic);
      onSave(words);
      setTopic('');
    } catch (e) {
      setError("AI生成失败，请检查网络或稍后再试。");
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Manual Input Section */}
        <div className="bg-white rounded-3xl shadow-xl p-6 border-4 border-joy-blue">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="text-joy-blue w-6 h-6" />
            <h2 className="text-2xl font-bold text-gray-700">手动输入</h2>
          </div>
          <p className="text-sm text-gray-500 mb-2">格式: 英文-中文 (例如: apple-苹果)</p>
          <textarea
            className="w-full h-64 p-4 border-2 border-gray-200 rounded-xl focus:border-joy-blue focus:ring-0 outline-none resize-none text-lg"
            placeholder={`apple-苹果\npick up-捡起\nice cream-冰淇淋`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            onClick={handleManualSave}
            className="w-full mt-4 bg-joy-blue hover:bg-blue-500 text-white font-bold py-3 px-2 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            保存到词库
          </button>
        </div>

        {/* AI Input Section */}
        <div className="bg-white rounded-3xl shadow-xl p-6 border-4 border-joy-yellow">
          <div className="flex items-center gap-2 mb-4">
            <Wand2 className="text-joy-yellow w-6 h-6" />
            <h2 className="text-2xl font-bold text-gray-700">AI 智能生成</h2>
          </div>
          <p className="text-sm text-gray-500 mb-6">想复习什么？输入主题，AI帮你出题！</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2">主题 (Topic)</label>
              <input
                type="text"
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-joy-yellow outline-none text-lg"
                placeholder="例如: 动物, 颜色, 厨房..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {['颜色', '身体部位', '学校', '家庭成员'].map(t => (
                <button 
                  key={t}
                  onClick={() => setTopic(t)}
                  className="px-3 py-1 bg-yellow-50 text-yellow-600 rounded-full text-sm hover:bg-yellow-100"
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              onClick={handleAiGenerate}
              disabled={isGenerating}
              className={`w-full bg-joy-yellow hover:bg-yellow-400 text-yellow-900 font-bold py-3 px-6 rounded-xl transition-all transform hover:scale-105 flex items-center justify-center gap-2 ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
              {isGenerating ? '正在施展魔法...' : '生成单词'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-r-xl">
          <p className="font-bold">哎呀!</p>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default WordInput;