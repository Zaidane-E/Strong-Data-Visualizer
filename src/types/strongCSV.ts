/**
 * Raw row from a Strong app CSV export.
 *
 * The CSV is semicolon-delimited with one row per set.
 * All fields are strings as they come directly from the parsed CSV.
 * Optional fields may be empty strings or absent depending on exercise type.
 */
export type StrongCSVRow = {
  /** Sequential workout identifier */
  "Workout #": string;

  /** Timestamp of the workout (e.g. "2024-01-15 08:30:00") */
  "Date": string;

  /** User-assigned or default workout name */
  "Workout Name": string;

  /** Total workout duration in seconds */
  "Duration (sec)": string;

  /** Name of the exercise performed */
  "Exercise Name": string;

  /** Order of this set within the exercise (1-based) */
  "Set Order": string;

  /** Weight used in kilograms; empty for bodyweight or cardio sets */
  "Weight (kg)"?: string;

  /** Number of repetitions performed; empty for cardio sets */
  "Reps"?: string;

  /** Rate of perceived exertion (0–10 scale); rarely populated */
  "RPE"?: string;

  /** Distance covered in meters; used for cardio exercises */
  "Distance (meters)"?: string;

  /** Duration of the set in seconds; used for timed or cardio exercises */
  "Seconds"?: string;

  /** Per-set notes from the user */
  "Notes"?: string;

  /** Per-workout notes from the user */
  "Workout Notes"?: string;
};
