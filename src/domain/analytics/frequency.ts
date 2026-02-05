import type { Set } from "@/domain/models/Set";
import type { Workout } from "@/domain/models/Workout";

export type WeeklyWorkoutCount = {
  /** ISO week string (YYYY-Www) */
  week: string;
  count: number;
};

export type WeeklyTrainingDays = {
  /** ISO week string (YYYY-Www) */
  week: string;
  days: number;
};

export type ExerciseSetsPerWeek = {
  exerciseId: string;
  /** ISO week string (YYYY-Www) */
  week: string;
  setCount: number;
};

export type ExerciseFrequency = {
  exerciseId: string;
  /** Total number of workouts containing this exercise */
  workoutCount: number;
};

export type WeekdayHeatmap = {
  /** 0 = Sunday, 6 = Saturday */
  day: number;
  workoutCount: number;
};

/** Extract ISO date (YYYY-MM-DD) from a Date. */
function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Extract ISO week string (YYYY-Www) from a Date. */
function toWeekKey(d: Date): string {
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const yearStart = new Date(date.getFullYear(), 0, 1);
  const weekNum = Math.ceil(
    ((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `${date.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

/** Number of workouts per ISO week. */
export function workoutsPerWeek(workouts: Workout[]): WeeklyWorkoutCount[] {
  const map = new Map<string, number>();
  for (const w of workouts) {
    const key = toWeekKey(w.date);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map, ([week, count]) => ({ week, count }));
}

/** Distinct training days per ISO week. */
export function trainingDaysPerWeek(workouts: Workout[]): WeeklyTrainingDays[] {
  const map = new Map<string, globalThis.Set<string>>();
  for (const w of workouts) {
    const weekKey = toWeekKey(w.date);
    if (!map.has(weekKey)) map.set(weekKey, new globalThis.Set());
    map.get(weekKey)!.add(toDateKey(w.date));
  }
  return Array.from(map, ([week, dates]) => ({ week, days: dates.size }));
}

/** Sets per exercise per ISO week. */
export function setsPerExercisePerWeek(sets: Set[]): ExerciseSetsPerWeek[] {
  const map = new Map<string, number>();
  for (const s of sets) {
    const key = `${s.exerciseId}::${toWeekKey(s.date)}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map, ([key, setCount]) => {
    const [exerciseId, week] = key.split("::");
    return { exerciseId, week, setCount };
  });
}

/** Number of distinct workouts each exercise appears in. */
export function exerciseFrequency(sets: Set[]): ExerciseFrequency[] {
  const map = new Map<string, globalThis.Set<string>>();
  for (const s of sets) {
    if (!map.has(s.exerciseId)) map.set(s.exerciseId, new globalThis.Set());
    map.get(s.exerciseId)!.add(s.workoutId);
  }
  return Array.from(map, ([exerciseId, workoutIds]) => ({
    exerciseId,
    workoutCount: workoutIds.size,
  }));
}

/** Workout count per weekday (0 = Sunday, 6 = Saturday). */
export function weekdayHeatmap(workouts: Workout[]): WeekdayHeatmap[] {
  const counts = new Array<number>(7).fill(0);
  for (const w of workouts) {
    counts[w.date.getDay()]++;
  }
  return counts.map((workoutCount, day) => ({ day, workoutCount }));
}
