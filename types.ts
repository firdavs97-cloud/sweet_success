
export enum CandyType {
  GUMMY_BEAR = 'GUMMY_BEAR',
  LOLLIPOP = 'LOLLIPOP',
  CHOCOLATE = 'CHOCOLATE',
  DONUT = 'DONUT',
  CUPCAKE = 'CUPCAKE'
}

export interface ParentReward {
  id: string;
  name: string;
  addedAt: number;
  requiredFills: number; // Number of jar fills needed for this specific prize
}

export interface WonPrize {
  id: string;
  name: string;
  wonAt: number;
  fillNumber: number;
}

export interface Task {
  id: string;
  title: string;
  reward: number;
  completed: boolean;
  candyType: CandyType;
}

export interface UserStats {
  points: number; 
  totalRedeemed: number; 
  tasksCompleted: number;
  multiplierWins: number;
  jarFillCount: number; // Total times the jar has reached 100%
  history: WonPrize[]; // List of previously won real-world prizes
  childAge: number;
}

export interface AppSettings {
  parentPin: string;
}
