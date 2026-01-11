
export enum ItemType {
  Extinguisher = 'extinguisher',
  Hydrant = 'hydrant',
  Helmet = 'helmet',
  Axe = 'axe',
  Truck = 'truck',
  Flame = 'flame'
}

export enum PowerUpType {
  RowColumn = 'rowColumn',
  Area = 'area',
  ExtraTime = 'extraTime'
}

export interface GridItem {
  id: string;
  type: ItemType;
  row: number;
  col: number;
  isMatched?: boolean;
}

export interface FireSafetyTip {
  title: string;
  content: string;
  icon: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface GameState {
  score: number;
  moves: number;
  level: number;
  isGameOver: boolean;
  powerUps: Record<PowerUpType, number>;
}
