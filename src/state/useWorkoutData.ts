"use client";

import { useMemo } from "react";
import type { StrongCSVRow } from "@/types/strongCSV";
import { normalizeStrongData } from "@/domain/normalizers/strongNormalizer";

import {
  volumePerWorkout,
  dailyVolume,
  weeklyVolume,
  volumePerExercise,
  dailyVolumePerExercise,
} from "@/domain/analytics/volume";

import {
  estimated1RMPerSet,
  bestDailyEstimated1RM,
  maxWeightPerWorkout,
  maxWeightPerDay,
  maxRepsPerDay,
  allTimeMax,
} from "@/domain/analytics/oneRM";

import {
  workoutsPerWeek,
  trainingDaysPerWeek,
  setsPerExercisePerWeek,
  exerciseFrequency,
  weekdayHeatmap,
} from "@/domain/analytics/frequency";

import {
  rollingVolumeAverage,
  setCountPerExercise,
  volumeSharePerExercise,
  topExercisesByVolume,
  exerciseDiversityPerWeek,
} from "@/domain/analytics/trends";

/** Central hook: normalizes CSV rows once, memoizes all derived analytics. */
export function useWorkoutData(rows: StrongCSVRow[]) {
  const { sets, workouts, exercises } = useMemo(
    () => normalizeStrongData(rows),
    [rows]
  );

  // Volume
  const volumeByWorkout = useMemo(() => volumePerWorkout(workouts), [workouts]);
  const volumeByDay = useMemo(() => dailyVolume(sets), [sets]);
  const volumeByWeek = useMemo(() => weeklyVolume(sets), [sets]);
  const volumeByExercise = useMemo(() => volumePerExercise(sets), [sets]);
  const volumeByDayByExercise = useMemo(
    () => dailyVolumePerExercise(sets),
    [sets]
  );

  // 1RM & maximums
  const estimated1RMs = useMemo(() => estimated1RMPerSet(sets), [sets]);
  const dailyBest1RM = useMemo(() => bestDailyEstimated1RM(sets), [sets]);
  const maxWeightByWorkout = useMemo(() => maxWeightPerWorkout(sets), [sets]);
  const maxWeightByDay = useMemo(() => maxWeightPerDay(sets), [sets]);
  const maxRepsByDay = useMemo(() => maxRepsPerDay(sets), [sets]);
  const allTimeMaxWeight = useMemo(() => allTimeMax(sets), [sets]);

  // Frequency
  const weeklyWorkouts = useMemo(() => workoutsPerWeek(workouts), [workouts]);
  const weeklyTrainingDays = useMemo(
    () => trainingDaysPerWeek(workouts),
    [workouts]
  );
  const exerciseSetsPerWeek = useMemo(
    () => setsPerExercisePerWeek(sets),
    [sets]
  );
  const exerciseFreq = useMemo(() => exerciseFrequency(sets), [sets]);
  const weekdayHeat = useMemo(() => weekdayHeatmap(workouts), [workouts]);

  // Trends
  const rolling7Day = useMemo(() => rollingVolumeAverage(sets, 7), [sets]);
  const rolling28Day = useMemo(() => rollingVolumeAverage(sets, 28), [sets]);
  const setsPerExercise = useMemo(() => setCountPerExercise(sets), [sets]);
  const volumeShare = useMemo(() => volumeSharePerExercise(sets), [sets]);
  const top10Exercises = useMemo(() => topExercisesByVolume(sets, 10), [sets]);
  const weeklyDiversity = useMemo(
    () => exerciseDiversityPerWeek(sets),
    [sets]
  );

  return {
    // Domain entities
    sets,
    workouts,
    exercises,

    // Volume
    volumeByWorkout,
    volumeByDay,
    volumeByWeek,
    volumeByExercise,
    volumeByDayByExercise,

    // 1RM & maximums
    estimated1RMs,
    dailyBest1RM,
    maxWeightByWorkout,
    maxWeightByDay,
    maxRepsByDay,
    allTimeMaxWeight,

    // Frequency
    weeklyWorkouts,
    weeklyTrainingDays,
    exerciseSetsPerWeek,
    exerciseFreq,
    weekdayHeat,

    // Trends
    rolling7Day,
    rolling28Day,
    setsPerExercise,
    volumeShare,
    top10Exercises,
    weeklyDiversity,
  } as const;
}
