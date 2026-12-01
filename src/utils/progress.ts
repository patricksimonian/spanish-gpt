export type DailyProgress = {
  date: string;
  reviewed: number;
  correct: number;
};

export type LearningProgress = {
  days: DailyProgress[];
  streak: number;
};

const STORAGE_KEY = "spanish-gpt-learning-progress-v1";

function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function readLearningProgress(): LearningProgress {
  if (typeof window === "undefined") return { days: [], streak: 0 };

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return { days: [], streak: 0 };
    const parsed = JSON.parse(stored) as LearningProgress;
    if (!Array.isArray(parsed.days)) return { days: [], streak: 0 };
    return { days: parsed.days, streak: calculateStreak(parsed.days) };
  } catch {
    return { days: [], streak: 0 };
  }
}

export function recordPractice(isCorrect: boolean) {
  if (typeof window === "undefined") return;

  const progress = readLearningProgress();
  const date = todayKey();
  const days = [...progress.days];
  const today = days.find((day) => day.date === date);

  if (today) {
    today.reviewed += 1;
    today.correct += Number(isCorrect);
  } else {
    days.push({ date, reviewed: 1, correct: Number(isCorrect) });
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ days }));
  } catch {
    // Progress remains usable for the current session when browser storage is unavailable.
  }
}

export function getProgressSummary(days: DailyProgress[]) {
  const today = todayKey();
  const todayProgress = days.find((day) => day.date === today);
  const reviewed = days.reduce((total, day) => total + day.reviewed, 0);
  const correct = days.reduce((total, day) => total + day.correct, 0);

  return {
    reviewed,
    todayReviewed: todayProgress?.reviewed ?? 0,
    accuracy: reviewed ? Math.round((correct / reviewed) * 100) : 0,
  };
}

function calculateStreak(days: DailyProgress[]) {
  const activeDates = new Set(days.filter((day) => day.reviewed > 0).map((day) => day.date));
  const cursor = new Date();
  if (!activeDates.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (activeDates.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
