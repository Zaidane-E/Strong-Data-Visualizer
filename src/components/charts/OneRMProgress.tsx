"use client";

import { useEffect, useMemo, useState } from "react";
import type { DailyBest1RM } from "@/domain/analytics/oneRM";
import type { Exercise } from "@/domain/models/Exercise";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Select } from "@/components/ui/Select";

type Props = {
  data: DailyBest1RM[];
  exercises: Exercise[];
};

export function OneRMProgress({ data, exercises }: Props) {
  const [Chart, setChart] = useState<React.ComponentType<{
    data: DailyBest1RM[];
  }> | null>(null);

  // Filter exercises that have 1RM data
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
    import("./OneRMProgressChart").then((mod) =>
      setChart(() => mod.OneRMProgressChart)
    );
  }, []);

  if (exercisesWithData.length === 0) {
    return <EmptyState label="No 1RM data available" />;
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
        id="exercise-select"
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
