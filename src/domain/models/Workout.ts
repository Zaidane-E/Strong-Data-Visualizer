import type { Set } from "./Set";

/** A single training session, grouping all sets performed. */
export type Workout = {
  id: string;
  date: Date;
  name: string;
  /** Total workout duration in seconds */
  durationSeconds: number;
  sets: Set[];
};
