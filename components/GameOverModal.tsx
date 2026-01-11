
import React from 'react';

interface GameOverModalProps {
  score: number;
  level: number;
  onRestart: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ score, level, onRestart }) => {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
          <i className="fa-solid fa-trophy text-4xl text-yellow-500"></i>
        </div>
        <h2 className="text-3xl font-bold text-gray-800">游戏结束</h2>
        <div className="flex justify-around text-lg">
          <div>
            <p className="text-gray-500 uppercase text-xs font-bold">最终积分</p>
            <p className="text-2xl font-black text-red-600">{score}</p>
          </div>
          <div>
            <p className="text-gray-500 uppercase text-xs font-bold">最高等级</p>
            <p className="text-2xl font-black text-blue-600">{level}</p>
          </div>
        </div>
        <p className="text-gray-600 italic">
          “消防安全不仅仅是游戏，更是生活的责任。”
        </p>
        <button 
          onClick={onRestart}
          className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xl transition-colors shadow-lg shadow-red-200"
        >
          再次挑战
        </button>
      </div>
    </div>
  );
};

export default GameOverModal;
