
import React, { useState } from 'react';
import { QuizQuestion } from '../types';

interface QuizModalProps {
  quiz: QuizQuestion;
  onAnswer: (correct: boolean) => void;
}

const QuizModal: React.FC<QuizModalProps> = ({ quiz, onAnswer }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleSelect = (index: number) => {
    if (showResult) return;
    setSelected(index);
    setShowResult(true);
    setTimeout(() => {
      onAnswer(index === quiz.answerIndex);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 border-4 border-red-600 rounded-3xl p-6 max-w-md w-full shadow-[0_0_50px_rgba(220,38,38,0.5)]">
        <div className="flex items-center gap-2 mb-6 text-red-500">
          <i className="fa-solid fa-triangle-exclamation text-2xl animate-pulse"></i>
          <h2 className="text-xl font-black uppercase tracking-widest">消防知识挑战</h2>
        </div>
        
        <p className="text-white text-lg font-medium mb-6">{quiz.question}</p>
        
        <div className="space-y-3">
          {quiz.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              className={`w-full p-4 rounded-xl text-left border-2 transition-all ${
                showResult 
                  ? i === quiz.answerIndex 
                    ? 'border-green-500 bg-green-500/20 text-green-400' 
                    : i === selected ? 'border-red-500 bg-red-500/20 text-red-400' : 'border-slate-700 opacity-50'
                  : 'border-slate-700 hover:border-red-500 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <span className="font-bold mr-3">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          ))}
        </div>

        {showResult && (
          <div className="mt-6 p-4 bg-slate-700/50 rounded-xl animate-in slide-in-from-bottom-2">
            <p className="text-sm text-slate-400 leading-relaxed italic">
              <span className="font-bold text-slate-200">解析：</span>{quiz.explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizModal;
