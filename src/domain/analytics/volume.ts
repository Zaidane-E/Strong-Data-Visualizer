import type { Set } from "@/domain/models/Set";
import type { Workout } from "@/domain/models/Workout";

export type WorkoutVolume = {
  workoutId: string;
  totalVolumeKg: number;
};

export type DailyVolume = {
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  totalVolumeKg: number;
};

export type WeeklyVolume = {
  /** ISO week string (YYYY-Www) */
  week: string;
  totalVolumeKg: number;
};

export type ExerciseVolume = {
  exerciseId: string;
  totalVolumeKg: number;
};

export type DailyExerciseVolume = {
  exerciseId: string;
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  totalVolumeKg: number;
};

/** Sum all non-null volumeKg values from a list of sets. */
function sumVolume(sets: Set[]): number {
  let total = 0;
  for (const s of sets) {
    if (s.volumeKg !== null) total += s.volumeKg;
  }
  return total;
}

/** Extract ISO date (YYYY-MM-DD) from a Date. */
function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Extract ISO week string (YYYY-Www) from a Date. */
function toWeekKey(d: Date): string {
  // Copy to avoid mutation
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  // ISO week: Monday is first day. Thursday determines the week's year.
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const yearStart = new Date(date.getFullYear(), 0, 1);
  const weekNum = Math.ceil(
    ((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `${date.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

/** Total volume per workout. */
export function volumePerWorkout(workouts: Workout[]): WorkoutVolume[] {
  return workouts.map((w) => ({
    workoutId: w.id,
    totalVolumeKg: sumVolume(w.sets),
  }));
}

/** Total volume per calendar day. */
export function dailyVolume(sets: Set[]): DailyVolume[] {
  const map = new Map<string, number>();
  for (const s of sets) {
    if (s.volumeKg === null) continue;
    const key = toDateKey(s.date);
    map.set(key, (map.get(key) ?? 0) + s.volumeKg);
  }
  return Array.from(map, ([date, totalVolumeKg]) => ({ date, totalVolumeKg }));
}

/** Total volume per ISO week. */
export function weeklyVolume(sets: Set[]): WeeklyVolume[] {
  const map = new Map<string, number>();
  for (const s of sets) {
    if (s.volumeKg === null) continue;
    const key = toWeekKey(s.date);
    map.set(key, (map.get(key) ?? 0) + s.volumeKg);
  }
  return Array.from(map, ([week, totalVolumeKg]) => ({ week, totalVolumeKg }));
}

/** Total volume per exercise. */
export function volumePerExercise(sets: Set[]): ExerciseVolume[] {
  const map = new Map<string, number>();
  for (const s of sets) {
    if (s.volumeKg === null) continue;
    map.set(s.exerciseId, (map.get(s.exerciseId) ?? 0) + s.volumeKg);
  }
  return Array.from(map, ([exerciseId, totalVolumeKg]) => ({
    exerciseId,
    totalVolumeKg,
  }));
}

/** Total volume per exercise per calendar day. */
export function dailyVolumePerExercise(sets: Set[]): DailyExerciseVolume[] {
  const map = new Map<string, number>();
  for (const s of sets) {
    if (s.volumeKg === null) continue;
    const key = `${s.exerciseId}::${toDateKey(s.date)}`;
    map.set(key, (map.get(key) ?? 0) + s.volumeKg);
  }
  return Array.from(map, ([key, totalVolumeKg]) => {
    const [exerciseId, date] = key.split("::");
    return { exerciseId, date, totalVolumeKg };
  });
}
