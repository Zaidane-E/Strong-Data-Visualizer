import type { Set } from "@/domain/models/Set";

export type SetEstimated1RM = {
  exerciseId: string;
  date: Date;
  estimated1RM: number;
};

export type DailyBest1RM = {
  exerciseId: string;
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  estimated1RM: number;
};

export type MaxWeight = {
  exerciseId: string;
  weightKg: number;
};

export type DailyMaxWeight = {
  exerciseId: string;
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  weightKg: number;
};

export type WorkoutMaxWeight = {
  exerciseId: string;
  workoutId: string;
  weightKg: number;
};

export type DailyMaxReps = {
  exerciseId: string;
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  reps: number;
};

/** Epley formula: 1RM ≈ weightKg * (1 + reps / 30) */
function epley(weightKg: number, reps: number): number {
  return weightKg * (1 + reps / 30);
}

/** Extract ISO date (YYYY-MM-DD) from a Date. */
function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Filter to sets that have both weight and reps. */
function strengthSets(sets: Set[]): Set[] {
  return sets.filter(
    (s): s is Set & { weightKg: number; reps: number } =>
      s.weightKg !== null && s.reps !== null
  );
}

/** Estimated 1RM for every qualifying set. */
export function estimated1RMPerSet(sets: Set[]): SetEstimated1RM[] {
  return strengthSets(sets).map((s) => ({
    exerciseId: s.exerciseId,
    date: s.date,
    estimated1RM: epley(s.weightKg!, s.reps!),
  }));
}

/** Best estimated 1RM per exercise per day. */
export function bestDailyEstimated1RM(sets: Set[]): DailyBest1RM[] {
  const map = new Map<string, DailyBest1RM>();
  for (const s of strengthSets(sets)) {
    const e1rm = epley(s.weightKg!, s.reps!);
    const key = `${s.exerciseId}::${toDateKey(s.date)}`;
    const existing = map.get(key);
    if (!existing || e1rm > existing.estimated1RM) {
      map.set(key, {
        exerciseId: s.exerciseId,
        date: toDateKey(s.date),
        estimated1RM: e1rm,
      });
    }
  }
  return Array.from(map.values());
}

/** Max weight per exercise per workout. */
export function maxWeightPerWorkout(sets: Set[]): WorkoutMaxWeight[] {
  const map = new Map<string, WorkoutMaxWeight>();
  for (const s of strengthSets(sets)) {
    const key = `${s.exerciseId}::${s.workoutId}`;
    const existing = map.get(key);
    if (!existing || s.weightKg! > existing.weightKg) {
      map.set(key, {
        exerciseId: s.exerciseId,
        workoutId: s.workoutId,
        weightKg: s.weightKg!,
      });
    }
  }
  return Array.from(map.values());
}

/** Max weight per exercise per day. */
export function maxWeightPerDay(sets: Set[]): DailyMaxWeight[] {
  const map = new Map<string, DailyMaxWeight>();
  for (const s of strengthSets(sets)) {
    const key = `${s.exerciseId}::${toDateKey(s.date)}`;
    const existing = map.get(key);
    if (!existing || s.weightKg! > existing.weightKg) {
      map.set(key, {
        exerciseId: s.exerciseId,
        date: toDateKey(s.date),
        weightKg: s.weightKg!,
      });
    }
  }
  return Array.from(map.values());
}

/** Max reps per exercise per day. */
export function maxRepsPerDay(sets: Set[]): DailyMaxReps[] {
  const map = new Map<string, DailyMaxReps>();
  for (const s of sets) {
    if (s.reps === null) continue;
    const key = `${s.exerciseId}::${toDateKey(s.date)}`;
    const existing = map.get(key);
    if (!existing || s.reps > existing.reps) {
      map.set(key, {
        exerciseId: s.exerciseId,
        date: toDateKey(s.date),
        reps: s.reps,
      });
    }
  }
  return Array.from(map.values());
}

/** All-time max weight per exercise. */
export function allTimeMax(sets: Set[]): MaxWeight[] {
  const map = new Map<string, MaxWeight>();
  for (const s of strengthSets(sets)) {
    const existing = map.get(s.exerciseId);
    if (!existing || s.weightKg! > existing.weightKg) {
      map.set(s.exerciseId, {
        exerciseId: s.exerciseId,
        weightKg: s.weightKg!,
      });
    }
  }
  return Array.from(map.values());
}
