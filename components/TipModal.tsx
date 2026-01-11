
import React from 'react';
import { FireSafetyTip } from '../types';

interface TipModalProps {
  tip: FireSafetyTip;
  onClose: () => void;
}

const TipModal: React.FC<TipModalProps> = ({ tip, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40 p-4 animate-in fade-in duration-300">
      <div className="bg-gradient-to-br from-red-50 to-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border-4 border-red-500">
        <div className="flex items-center justify-center mb-4">
          <div className="p-4 bg-red-100 rounded-full">
            <i className={`fa-solid ${tip.icon} text-3xl text-red-600`}></i>
          </div>
        </div>
        <h3 className="text-2xl font-bold text-center text-red-700 mb-2">{tip.title}</h3>
        <p className="text-gray-700 text-center leading-relaxed mb-6">
          {tip.content}
        </p>
        <button 
          onClick={onClose}
          className="w-full py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
        >
          学习了！
        </button>
      </div>
    </div>
  );
};

export default TipModal;
