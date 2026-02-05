import type { StrongCSVRow } from "@/types/strongCSV";
import type { Set } from "@/domain/models/Set";
import type { Workout } from "@/domain/models/Workout";
import type { Exercise } from "@/domain/models/Exercise";

export type NormalizedData = {
  sets: Set[];
  workouts: Workout[];
  exercises: Exercise[];
};

/** Parse a numeric CSV field. Returns null for empty, undefined, or non-numeric values. */
function parseNum(value: string | undefined): number | null {
  if (value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Generate a stable exercise ID from its name. */
function exerciseId(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-");
}

/** Generate a stable workout ID from the workout number. */
function workoutId(workoutNum: string): string {
  return `workout-${workoutNum}`;
}

/** Normalize raw Strong CSV rows into domain entities. */
export function normalizeStrongData(rows: StrongCSVRow[]): NormalizedData {
  const exerciseMap = new Map<string, Exercise>();
  const workoutMap = new Map<string, Workout>();
  const sets: Set[] = [];

  for (const row of rows) {
    // Exercise
    const exId = exerciseId(row["Exercise Name"]);
    if (!exerciseMap.has(exId)) {
      exerciseMap.set(exId, { id: exId, name: row["Exercise Name"] });
    }

    // Numeric fields
    const weightKg = parseNum(row["Weight (kg)"]);
    const reps = parseNum(row["Reps"]);
    const rpe = parseNum(row["RPE"]);
    const distanceMeters = parseNum(row["Distance (meters)"]);
    const durationSeconds = parseNum(row["Seconds"]);
    const volumeKg =
      weightKg !== null && reps !== null ? weightKg * reps : null;

    const wId = workoutId(row["Workout #"]);
    const date = new Date(row["Date"]);

    // Set
    const set: Set = {
      workoutId: wId,
      exerciseId: exId,
      date,
      setOrder: Number(row["Set Order"]),
      weightKg,
      reps,
      rpe,
      distanceMeters,
      durationSeconds,
      volumeKg,
    };
    sets.push(set);

    // Workout (accumulate sets)
    if (!workoutMap.has(wId)) {
      workoutMap.set(wId, {
        id: wId,
        date,
        name: row["Workout Name"],
        durationSeconds: Number(row["Duration (sec)"]),
        sets: [],
      });
    }
    workoutMap.get(wId)!.sets.push(set);
  }

  return {
    sets,
    workouts: Array.from(workoutMap.values()),
    exercises: Array.from(exerciseMap.values()),
  };
}
