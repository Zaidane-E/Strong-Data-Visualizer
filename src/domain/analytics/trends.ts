import type { Set } from "@/domain/models/Set";

export type RollingAverage = {
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  average: number;
};

export type ExerciseSetCount = {
  exerciseId: string;
  setCount: number;
};

export type ExerciseVolumeShare = {
  exerciseId: string;
  totalVolumeKg: number;
  /** Fraction of total volume (0–1) */
  share: number;
};

export type WeeklyExerciseDiversity = {
  /** ISO week string (YYYY-Www) */
  week: string;
  uniqueExercises: number;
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

/**
 * Rolling average of daily volume over a given window.
 * Returns one entry per day that has data, averaged over the preceding `windowDays`.
 */
export function rollingVolumeAverage(
  sets: Set[],
  windowDays: number
): RollingAverage[] {
  // Aggregate daily volume
  const dailyMap = new Map<string, number>();
  for (const s of sets) {
    if (s.volumeKg === null) continue;
    const key = toDateKey(s.date);
    dailyMap.set(key, (dailyMap.get(key) ?? 0) + s.volumeKg);
  }

  // Sort days chronologically
  const sorted = Array.from(dailyMap.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  return sorted.map(([date], i) => {
    const currentMs = new Date(date).getTime();
    const windowStartMs = currentMs - (windowDays - 1) * 86400000;
    let sum = 0;
    let count = 0;
    for (let j = i; j >= 0; j--) {
      const dayMs = new Date(sorted[j][0]).getTime();
      if (dayMs < windowStartMs) break;
      sum += sorted[j][1];
      count++;
    }
    return { date, average: count > 0 ? sum / count : 0 };
  });
}

/** Total set count per exercise. */
export function setCountPerExercise(sets: Set[]): ExerciseSetCount[] {
  const map = new Map<string, number>();
  for (const s of sets) {
    map.set(s.exerciseId, (map.get(s.exerciseId) ?? 0) + 1);
  }
  return Array.from(map, ([exerciseId, setCount]) => ({
    exerciseId,
    setCount,
  }));
}

/** Volume share per exercise as a fraction of total volume. */
export function volumeSharePerExercise(sets: Set[]): ExerciseVolumeShare[] {
  const map = new Map<string, number>();
  let totalVolume = 0;
  for (const s of sets) {
    if (s.volumeKg === null) continue;
    map.set(s.exerciseId, (map.get(s.exerciseId) ?? 0) + s.volumeKg);
    totalVolume += s.volumeKg;
  }
  return Array.from(map, ([exerciseId, totalVolumeKg]) => ({
    exerciseId,
    totalVolumeKg,
    share: totalVolume > 0 ? totalVolumeKg / totalVolume : 0,
  }));
}

/** Top N exercises by total volume. */
export function topExercisesByVolume(
  sets: Set[],
  n: number
): ExerciseVolumeShare[] {
  return volumeSharePerExercise(sets)
    .sort((a, b) => b.totalVolumeKg - a.totalVolumeKg)
    .slice(0, n);
}

/** Number of unique exercises per ISO week. */
export function exerciseDiversityPerWeek(
  sets: Set[]
): WeeklyExerciseDiversity[] {
  const map = new Map<string, globalThis.Set<string>>();
  for (const s of sets) {
    const key = toWeekKey(s.date);
    if (!map.has(key)) map.set(key, new globalThis.Set());
    map.get(key)!.add(s.exerciseId);
  }
  return Array.from(map, ([week, exercises]) => ({
    week,
    uniqueExercises: exercises.size,
  }));
}
