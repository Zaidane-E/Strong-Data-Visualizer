/** Atomic unit of training data. One CSV row maps to one Set. */
export type Set = {
  workoutId: string;
  exerciseId: string;
  date: Date;
  setOrder: number;

  /** Weight in kilograms; null for bodyweight or cardio sets */
  weightKg: number | null;
  /** Repetitions performed; null for cardio sets */
  reps: number | null;
  /** Rate of perceived exertion (0–10); null if not recorded */
  rpe: number | null;

  /** Distance in meters; null for non-cardio sets */
  distanceMeters: number | null;
  /** Duration in seconds; null for non-timed sets */
  durationSeconds: number | null;

  /** Derived: weightKg * reps; null if either is absent */
  volumeKg: number | null;
};
