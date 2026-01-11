
import React from 'react';
import { ItemType } from '../types';
import { ITEM_CONFIG } from '../constants';

interface TileProps {
  type: ItemType;
  isSelected: boolean;
  isMatched: boolean;
  onClick: () => void;
}

const Tile: React.FC<TileProps> = ({ type, isSelected, isMatched, onClick }) => {
  const config = ITEM_CONFIG[type];
  
  return (
    <div 
      onClick={onClick}
      className={`
        relative flex items-center justify-center rounded-lg cursor-pointer
        transition-all duration-200 transform
        ${config.bg} 
        ${isSelected ? 'scale-110 ring-4 ring-yellow-400 z-10 shadow-lg' : 'hover:scale-105'}
        ${isMatched ? 'opacity-0 scale-50' : 'opacity-100'}
        w-full h-full border border-white/20
      `}
    >
      <i className={`fa-solid ${config.icon} ${config.color} text-2xl md:text-3xl`}></i>
      {isSelected && (
        <div className="absolute inset-0 bg-white/20 rounded-lg animate-pulse"></div>
      )}
    </div>
  );
};

export default Tile;
