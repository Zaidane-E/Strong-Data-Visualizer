"use client";

import { useEffect, useMemo, useState } from "react";
import type { ExerciseSetsPerWeek } from "@/domain/analytics/frequency";
import type { Exercise } from "@/domain/models/Exercise";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Select } from "@/components/ui/Select";

type Props = {
  data: ExerciseSetsPerWeek[];
  exercises: Exercise[];
};

export function ExerciseFrequency({ data, exercises }: Props) {
  const [Chart, setChart] = useState<React.ComponentType<{
    data: ExerciseSetsPerWeek[];
  }> | null>(null);

  // Filter exercises that have frequency data
  const exercisesWithData = useMemo(() => {
    const idsWithData = new Set(data.map((d) => d.exerciseId));
    return exercises.filter((e) => idsWithData.has(e.id));
  }, [data, exercises]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("");

  // Auto-select first exercise when data changes
  useEffect(() => {
    if (exercisesWithData.length > 0 && !selectedExerciseId) {
      setSelectedExerciseId(exercisesWithData[0].id);
    }
  }, [exercisesWithData, selectedExerciseId]);

  useEffect(() => {
    import("./ExerciseFrequencyChart").then((mod) =>
      setChart(() => mod.ExerciseFrequencyChart)
    );
  }, []);

  if (exercisesWithData.length === 0) {
    return <EmptyState label="No frequency data available" />;
  }

  const filteredData = data.filter((d) => d.exerciseId === selectedExerciseId);

  const options = exercisesWithData.map((e) => ({
    value: e.id,
    label: e.name,
  }));

  return (
    <div className="flex flex-col gap-3">
      <Select
        value={selectedExerciseId}
        onChange={setSelectedExerciseId}
        options={options}
        id="exercise-frequency-select"
      />
      {!Chart ? (
        <LoadingState label="Loading chart..." />
      ) : filteredData.length === 0 ? (
        <EmptyState label="No data for selected exercise" />
      ) : (
        <Chart data={filteredData} />
      )}
    </div>
  );
}
