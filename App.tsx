
import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ItemType, GridItem, FireSafetyTip, PowerUpType, QuizQuestion } from './types';
import { GRID_SIZE, INITIAL_MOVES, SAFETY_TIPS } from './constants';
import Tile from './components/Tile';
import GameOverModal from './components/GameOverModal';
import TipModal from './components/TipModal';
import QuizModal from './components/QuizModal';
import { getPersonalizedSafetyTip, generateQuizQuestion } from './services/geminiService';
import { audioService } from './services/audioService';

const itemTypes = Object.values(ItemType);

const App: React.FC = () => {
  const [grid, setGrid] = useState<GridItem[][]>([]);
  const [selected, setSelected] = useState<{ r: number, c: number } | null>(null);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(INITIAL_MOVES);
  const [level, setLevel] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const [currentTip, setCurrentTip] = useState<FireSafetyTip>(SAFETY_TIPS[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiInsight, setAiInsight] = useState("准备好成为消防英雄了吗？");
  const [isMuted, setIsMuted] = useState(false);
  
  const [powerUps, setPowerUps] = useState<Record<PowerUpType, number>>({
    [PowerUpType.RowColumn]: 1,
    [PowerUpType.Area]: 1,
    [PowerUpType.ExtraTime]: 0
  });
  const [activePowerUp, setActivePowerUp] = useState<PowerUpType | null>(null);
  const [quiz, setQuiz] = useState<QuizQuestion | null>(null);
  const [matchCountTotal, setMatchCountTotal] = useState(0);

  const initGrid = useCallback(() => {
    let newGrid: GridItem[][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      newGrid[r] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        newGrid[r][c] = {
          id: uuidv4(),
          type: itemTypes[Math.floor(Math.random() * itemTypes.length)],
          row: r,
          col: c
        };
      }
    }
    setGrid(newGrid);
    setScore(0);
    setMoves(INITIAL_MOVES);
    setLevel(1);
    setIsGameOver(false);
    setPowerUps({
      [PowerUpType.RowColumn]: 1,
      [PowerUpType.Area]: 1,
      [PowerUpType.ExtraTime]: 0
    });
    setMatchCountTotal(0);
  }, []);

  useEffect(() => {
    initGrid();
  }, [initGrid]);

  useEffect(() => {
    audioService.setMuted(isMuted);
  }, [isMuted]);

  const checkMatches = useCallback((currentGrid: GridItem[][]) => {
    const matches: Set<string> = new Set();
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE - 2; c++) {
        const t1 = currentGrid[r][c].type;
        const t2 = currentGrid[r][c + 1].type;
        const t3 = currentGrid[r][c + 2].type;
        if (t1 === t2 && t2 === t3) {
          [0, 1, 2].forEach(i => matches.add(`${r},${c + i}`));
        }
      }
    }
    for (let c = 0; c < GRID_SIZE; c++) {
      for (let r = 0; r < GRID_SIZE - 2; r++) {
        const t1 = currentGrid[r][c].type;
        const t2 = currentGrid[r + 1][c].type;
        const t3 = currentGrid[r + 2][c].type;
        if (t1 === t2 && t2 === t3) {
          [0, 1, 2].forEach(i => matches.add(`${r + i},${c}`));
        }
      }
    }
    return Array.from(matches).map(m => {
      const [r, c] = m.split(',').map(Number);
      return { r, c };
    });
  }, []);

  const triggerQuiz = async () => {
    const question = await generateQuizQuestion();
    setQuiz(question);
  };

  const processMatches = useCallback(async (startGrid?: GridItem[][]) => {
    setIsProcessing(true);
    let currentGrid = startGrid || [...grid.map(row => row.map(item => ({ ...item })))];
    let totalMatchedThisTurn = 0;
    let turnHasMatch = false;

    while (true) {
      const matchedCoords = checkMatches(currentGrid);
      if (matchedCoords.length === 0) break;

      turnHasMatch = true;
      totalMatchedThisTurn += matchedCoords.length;
      audioService.playMatch();

      matchedCoords.forEach(({ r, c }) => {
        currentGrid[r][c].isMatched = true;
      });
      setGrid([...currentGrid]);
      await new Promise(r => setTimeout(r, 200));

      for (let c = 0; c < GRID_SIZE; c++) {
        let emptySpots = 0;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (currentGrid[r][c].isMatched) {
            emptySpots++;
          } else if (emptySpots > 0) {
            currentGrid[r + emptySpots][c] = { ...currentGrid[r][c], row: r + emptySpots };
            currentGrid[r][c].isMatched = true;
          }
        }
        for (let r = 0; r < emptySpots; r++) {
          currentGrid[r][c] = {
            id: uuidv4(),
            type: itemTypes[Math.floor(Math.random() * itemTypes.length)],
            row: r,
            col: c
          };
        }
      }
      setGrid([...currentGrid]);
      await new Promise(r => setTimeout(r, 200));
    }

    if (totalMatchedThisTurn > 0) {
      const addedScore = totalMatchedThisTurn * 10 * level;
      setScore(prev => {
        const ns = prev + addedScore;
        const nextThreshold = level * 1000;
        if (ns >= nextThreshold) {
          setLevel(l => {
            audioService.playLevelUp();
            return l + 1;
          });
          setMoves(m => m + 5);
          getPersonalizedSafetyTip(ns, level + 1).then(setAiInsight);
        }
        return ns;
      });

      setMatchCountTotal(prev => {
        const next = prev + totalMatchedThisTurn;
        if (next >= 20) {
          triggerQuiz();
          return 0;
        }
        return next;
      });
    }
    setIsProcessing(false);
  }, [grid, checkMatches, level]);

  const usePowerUp = async (r: number, c: number, type: PowerUpType) => {
    if (powerUps[type] <= 0) return;
    setIsProcessing(true);
    audioService.playPowerUp();
    let newGrid = [...grid.map(row => row.map(item => ({ ...item })))];
    
    if (type === PowerUpType.RowColumn) {
      for (let i = 0; i < GRID_SIZE; i++) {
        newGrid[r][i].isMatched = true;
        newGrid[i][c].isMatched = true;
      }
    } else if (type === PowerUpType.Area) {
      for (let i = r - 1; i <= r + 1; i++) {
        for (let j = c - 1; j <= c + 1; j++) {
          if (i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE) {
            newGrid[i][j].isMatched = true;
          }
        }
      }
    }

    setPowerUps(prev => ({ ...prev, [type]: prev[type] - 1 }));
    setActivePowerUp(null);
    setGrid(newGrid);
    await new Promise(r => setTimeout(r, 300));
    processMatches(newGrid);
  };

  const handleTileClick = async (r: number, c: number) => {
    if (isProcessing || isGameOver) return;

    if (activePowerUp) {
      usePowerUp(r, c, activePowerUp);
      return;
    }

    if (!selected) {
      setSelected({ r, c });
      audioService.playSwap(); // Play small click sound for selection
    } else {
      const { r: sr, c: sc } = selected;
      const isAdjacent = (Math.abs(r - sr) === 1 && c === sc) || (Math.abs(c - sc) === 1 && r === sr);

      if (isAdjacent) {
        audioService.playSwap();
        let newGrid = [...grid.map(row => row.map(item => ({ ...item })))];
        const tempType = newGrid[r][c].type;
        newGrid[r][c].type = newGrid[sr][sc].type;
        newGrid[sr][sc].type = tempType;

        const matches = checkMatches(newGrid);
        if (matches.length > 0) {
          setGrid(newGrid);
          setMoves(prev => {
            if (prev <= 1) setIsGameOver(true);
            return prev - 1;
          });
          setSelected(null);
          setTimeout(() => processMatches(newGrid), 100);
        } else {
          setSelected(null);
        }
      } else {
        setSelected({ r, c });
        audioService.playSwap();
      }
    }
  };

  const handleQuizAnswer = (correct: boolean) => {
    setQuiz(null);
    if (correct) {
      audioService.playCorrect();
      setScore(prev => prev + 200);
      const types = Object.values(PowerUpType);
      const randomType = types[Math.floor(Math.random() * types.length)];
      setPowerUps(prev => ({ ...prev, [randomType]: prev[randomType] + 1 }));
      setAiInsight("太棒了！答对了消防知识，奖励你一个救援道具！");
    } else {
      audioService.playWrong();
      setAiInsight("没关系，记住这个消防知识点，安全第一。");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-4 px-2 md:py-8 bg-slate-900 text-white font-sans overflow-hidden">
      {/* HUD */}
      <div className="w-full max-w-lg bg-slate-800/80 backdrop-blur-md rounded-2xl p-4 flex justify-between items-center shadow-xl border border-slate-700/50 sticky top-4 z-30">
        <div className="text-center">
          <p className="text-[10px] text-slate-400 font-bold">积分</p>
          <p className="text-2xl font-black text-yellow-400">{score}</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-400 font-bold">步数</p>
          <p className={`text-2xl font-black ${moves <= 5 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{moves}</p>
        </div>
        <div className="flex flex-col items-center">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="mb-1 p-2 hover:bg-slate-700 rounded-full transition-colors"
          >
            <i className={`fa-solid ${isMuted ? 'fa-volume-xmark text-slate-500' : 'fa-volume-high text-blue-400'}`}></i>
          </button>
          <p className="text-[10px] text-slate-400 font-bold">等级 {level}</p>
        </div>
      </div>

      {/* AI Insight */}
      <div className="w-full max-w-lg mt-4 animate-in fade-in slide-in-from-top-4">
        <div className="bg-red-900/20 border-l-4 border-red-500 p-3 rounded-r-lg flex items-start gap-3">
          <i className="fa-solid fa-robot text-red-500 mt-1"></i>
          <p className="text-sm text-slate-200 italic">{aiInsight}</p>
        </div>
      </div>

      {/* Grid */}
      <div className={`grid-container relative mt-6 bg-slate-800 p-2 md:p-4 rounded-3xl shadow-2xl border-4 transition-colors ${activePowerUp ? 'border-yellow-500' : 'border-slate-700'}`}>
        <div className="grid grid-cols-7 grid-rows-7 gap-1 h-full w-full">
          {grid.map((row, r) => 
            row.map((item, c) => (
              <Tile 
                key={item.id}
                type={item.type}
                isSelected={selected?.r === r && selected?.c === c}
                isMatched={!!item.isMatched}
                onClick={() => handleTileClick(r, c)}
              />
            ))
          )}
        </div>
        {activePowerUp && (
          <div className="absolute inset-0 bg-yellow-500/10 pointer-events-none flex items-center justify-center">
            <p className="bg-yellow-500 text-slate-900 font-bold px-4 py-1 rounded-full shadow-lg">选择目标位置释放技能</p>
          </div>
        )}
      </div>

      {/* Power-ups Panel */}
      <div className="w-full max-w-lg mt-6 bg-slate-800/50 rounded-2xl p-4 flex justify-around gap-2 border border-slate-700">
        <button 
          onClick={() => {
            if (powerUps[PowerUpType.RowColumn] > 0) {
              setActivePowerUp(activePowerUp === PowerUpType.RowColumn ? null : PowerUpType.RowColumn);
            }
          }}
          disabled={powerUps[PowerUpType.RowColumn] <= 0}
          className={`relative group p-3 rounded-xl transition-all ${activePowerUp === PowerUpType.RowColumn ? 'bg-yellow-500 scale-110 shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-slate-700 hover:bg-slate-600'} ${powerUps[PowerUpType.RowColumn] <= 0 ? 'opacity-30 grayscale cursor-not-allowed' : ''}`}
        >
          <i className={`fa-solid fa-fire-extinguisher text-2xl ${activePowerUp === PowerUpType.RowColumn ? 'text-slate-900' : 'text-red-500'}`}></i>
          <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{powerUps[PowerUpType.RowColumn]}</span>
          <p className="text-[9px] mt-1 text-slate-400 font-bold group-hover:text-slate-200">消除行列</p>
        </button>

        <button 
          onClick={() => {
            if (powerUps[PowerUpType.Area] > 0) {
              setActivePowerUp(activePowerUp === PowerUpType.Area ? null : PowerUpType.Area);
            }
          }}
          disabled={powerUps[PowerUpType.Area] <= 0}
          className={`relative group p-3 rounded-xl transition-all ${activePowerUp === PowerUpType.Area ? 'bg-yellow-500 scale-110 shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-slate-700 hover:bg-slate-600'} ${powerUps[PowerUpType.Area] <= 0 ? 'opacity-30 grayscale cursor-not-allowed' : ''}`}
        >
          <i className={`fa-solid fa-faucet text-2xl ${activePowerUp === PowerUpType.Area ? 'text-slate-900' : 'text-blue-500'}`}></i>
          <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{powerUps[PowerUpType.Area]}</span>
          <p className="text-[9px] mt-1 text-slate-400 font-bold group-hover:text-slate-200">区域爆破</p>
        </button>

        <button 
          onClick={() => {
            if (powerUps[PowerUpType.ExtraTime] > 0) {
              setMoves(prev => prev + 5);
              setPowerUps(p => ({ ...p, [PowerUpType.ExtraTime]: p[PowerUpType.ExtraTime] - 1 }));
              audioService.playPowerUp();
              setAiInsight("警报解除！争取到了额外 5 次行动时间！");
            }
          }}
          disabled={powerUps[PowerUpType.ExtraTime] <= 0}
          className={`relative group p-3 rounded-xl transition-all bg-slate-700 hover:bg-slate-600 ${powerUps[PowerUpType.ExtraTime] <= 0 ? 'opacity-30 grayscale cursor-not-allowed' : ''}`}
        >
          <i className="fa-solid fa-bell text-2xl text-yellow-500 animate-shake"></i>
          <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{powerUps[PowerUpType.ExtraTime]}</span>
          <p className="text-[9px] mt-1 text-slate-400 font-bold group-hover:text-slate-200">增加步数</p>
        </button>
      </div>

      {/* Footer Info */}
      <div className="mt-auto py-4 text-[10px] text-slate-500 text-center">
        持续消除元素以触发消防知识挑战。答对可解锁强力装备！
      </div>

      {/* Modals */}
      {quiz && <QuizModal quiz={quiz} onAnswer={handleQuizAnswer} />}
      {showTip && <TipModal tip={currentTip} onClose={() => setShowTip(false)} />}
      {isGameOver && <GameOverModal score={score} level={level} onRestart={initGrid} />}
    </div>
  );
};

export default App;
