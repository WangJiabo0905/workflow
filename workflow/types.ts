
export interface Session {
  id: string;
  startTime: number;
  endTime: number | null;
  type: 'DEEP' | 'ROUTINE' | 'WASTE'; // System 1: Time Type
  energy: number; // System 1: Energy Level (1-5)
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  necessity: 'NEED' | 'WANT' | 'IMPULSE'; // System 2: Necessity
  note: string;
  timestamp: number;
}

export interface SleepRecord {
  id: string;
  dateStr: string; // The date you woke up
  startTime: number;
  endTime: number;
  quality: number; // 1-5
  screenBeforeBed: boolean; // System 3
}

export interface SkillRecord {
  id: string;
  timestamp: number;
  skillName: string;
  projectContext: string;
  durationMinutes: number; // System 4
}

export interface CashPools {
  daily: { current: number; target: number };
  buffer: { current: number; target: number };
  safety: { current: number; target: number }; // System 5
}

export interface DayRecord {
  dateStr: string; 
  totalMs: number;
  sessions: Session[];
  expenses: Expense[];
  sleep: SleepRecord | null;
  skills: SkillRecord[];
}

export interface DashboardData {
  deepWorkHours: number;
  shallowWorkHours: number;
  unnecessarySpendRatio: number;
  avgSleepHours: number;
  skillHours: number;
  pools: CashPools;
  dates: string[];
}

export enum ViewMode {
  TIMER = 'TIMER',
  WALLET = 'WALLET',
  BODY = 'BODY',
  GROWTH = 'GROWTH',
  DASHBOARD = 'DASHBOARD',
}
