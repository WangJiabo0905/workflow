import { DayRecord, Session, Expense, SleepRecord, SkillRecord, CashPools, DashboardData } from '../types';

const STORAGE_KEY = 'workflow_ai_data';
const CURRENT_SESSION_KEY = 'workflow_ai_current_session';
const POOLS_KEY = 'workflow_ai_cash_pools';

export const getShiftDateStr = (date: Date = new Date()): string => {
  const adjustedDate = new Date(date);
  adjustedDate.setHours(adjustedDate.getHours() - 6);
  return adjustedDate.toISOString().split('T')[0];
};

export const loadRecords = (): Record<string, DayRecord> => {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : {};
};

export const saveRecords = (records: Record<string, DayRecord>) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

// --- System 5: Cash Pools ---
export const loadCashPools = (): CashPools => {
  const raw = localStorage.getItem(POOLS_KEY);
  if (raw) return JSON.parse(raw);
  return {
    daily: { current: 0, target: 5000 },
    buffer: { current: 0, target: 30000 },
    safety: { current: 0, target: 100000 },
  };
};

export const saveCashPools = (pools: CashPools) => {
  localStorage.setItem(POOLS_KEY, JSON.stringify(pools));
};

// --- Session Logic ---
export const saveCurrentSession = (session: Session | null) => {
  if (session) {
    localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(CURRENT_SESSION_KEY);
  }
};

export const loadCurrentSession = (): Session | null => {
  const raw = localStorage.getItem(CURRENT_SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
};

export const addSessionToHistory = (session: Session) => {
  if (!session.endTime) return;

  const records = loadRecords();
  const shiftDate = getShiftDateStr(new Date(session.startTime));
  
  if (!records[shiftDate]) initDayRecord(records, shiftDate);

  records[shiftDate].sessions.push(session);
  records[shiftDate].totalMs += (session.endTime - session.startTime);

  saveRecords(records);
};

// --- Expense Logic ---
export const addExpenseToHistory = (amount: number, category: string, necessity: 'NEED'|'WANT'|'IMPULSE', note: string) => {
  const records = loadRecords();
  const now = new Date();
  const shiftDate = getShiftDateStr(now);

  if (!records[shiftDate]) initDayRecord(records, shiftDate);

  const newExpense: Expense = {
    id: crypto.randomUUID(),
    amount,
    category,
    necessity,
    note,
    timestamp: now.getTime()
  };

  records[shiftDate].expenses.push(newExpense);
  saveRecords(records);
};

// --- Sleep Logic ---
export const saveSleepRecord = (record: SleepRecord) => {
  const records = loadRecords();
  // Sleep usually belongs to the "waking up" day or the "shift" day. 
  // We'll associate it with the record key passed in (usually today).
  const dateStr = record.dateStr;
  
  if (!records[dateStr]) initDayRecord(records, dateStr);
  
  records[dateStr].sleep = record;
  saveRecords(records);
};

// --- Skill Logic ---
export const addSkillRecord = (skillName: string, projectContext: string, durationMinutes: number) => {
  const records = loadRecords();
  const now = new Date();
  const shiftDate = getShiftDateStr(now);

  if (!records[shiftDate]) initDayRecord(records, shiftDate);

  const newSkill: SkillRecord = {
    id: crypto.randomUUID(),
    timestamp: now.getTime(),
    skillName,
    projectContext,
    durationMinutes
  };

  records[shiftDate].skills.push(newSkill);
  saveRecords(records);
};

// --- Helpers ---
const initDayRecord = (records: Record<string, DayRecord>, dateStr: string) => {
  records[dateStr] = {
    dateStr,
    totalMs: 0,
    sessions: [],
    expenses: [],
    sleep: null,
    skills: []
  };
};

export const getDayRecord = (dateStr: string = getShiftDateStr()): DayRecord => {
  const records = loadRecords();
  if (!records[dateStr]) {
    return {
      dateStr,
      totalMs: 0,
      sessions: [],
      expenses: [],
      sleep: null,
      skills: []
    };
  }
  return records[dateStr];
};

export const getDashboardData = (): DashboardData => {
  const records = loadRecords();
  const pools = loadCashPools();
  const today = new Date();
  today.setHours(today.getHours() - 6);
  
  let deepWorkMs = 0;
  let shallowWorkMs = 0;
  let unnecessarySpend = 0;
  let totalSpend = 0;
  let totalSleepMins = 0;
  let sleepDays = 0;
  let skillMins = 0;
  const dates: string[] = [];

  // Last 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    dates.push(dateStr);
    
    const rec = records[dateStr];
    if (rec) {
      // Time
      (rec.sessions || []).forEach(s => {
        const duration = (s.endTime || 0) - s.startTime;
        if (s.type === 'DEEP') deepWorkMs += duration;
        else shallowWorkMs += duration;
      });

      // Money
      (rec.expenses || []).forEach(e => {
        totalSpend += e.amount;
        if (e.necessity === 'WANT' || e.necessity === 'IMPULSE') {
          unnecessarySpend += e.amount;
        }
      });

      // Sleep
      if (rec.sleep) {
        const duration = (rec.sleep.endTime - rec.sleep.startTime) / (1000 * 60);
        totalSleepMins += duration;
        sleepDays++;
      }

      // Skills
      (rec.skills || []).forEach(sk => {
        skillMins += sk.durationMinutes;
      });
    }
  }

  return {
    deepWorkHours: deepWorkMs / (1000 * 60 * 60),
    shallowWorkHours: shallowWorkMs / (1000 * 60 * 60),
    unnecessarySpendRatio: totalSpend > 0 ? (unnecessarySpend / totalSpend) * 100 : 0,
    avgSleepHours: sleepDays > 0 ? (totalSleepMins / sleepDays) / 60 : 0,
    skillHours: skillMins / 60,
    pools,
    dates
  };
};

// --- New Exports needed by Components ---

export const getWeeklyData = () => {
  const records = loadRecords();
  const today = new Date();
  today.setHours(today.getHours() - 6);
  
  const data = [];
  // Last 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const rec = records[dateStr];
    
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    
    let hours = 0;
    let spent = 0;

    if (rec) {
      (rec.sessions || []).forEach(s => {
        const duration = (s.endTime || 0) - s.startTime;
        hours += duration;
      });

      (rec.expenses || []).forEach(e => {
        spent += e.amount;
      });
    }

    data.push({
      name: dayName,
      hours: Number((hours / (1000 * 60 * 60)).toFixed(1)),
      spent: spent
    });
  }

  return data;
};

export const getAllRecordsAsArray = (): DayRecord[] => {
  const records = loadRecords();
  return Object.values(records);
};

export const getTodayExpenses = (): Expense[] => {
  const record = getDayRecord();
  return record.expenses || [];
};

export const getTodaySpent = (): number => {
  const expenses = getTodayExpenses();
  return expenses.reduce((sum, exp) => sum + exp.amount, 0);
};