"use client";

import { useEffect, useState } from "react";
import type { WeeklyTrainingDays } from "@/domain/analytics/frequency";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";

type Props = {
  data: WeeklyTrainingDays[];
};

export function TrainingDaysPerWeek({ data }: Props) {
  const [Chart, setChart] = useState<React.ComponentType<{ data: WeeklyTrainingDays[] }> | null>(null);

  useEffect(() => {
    import("./TrainingDaysPerWeekChart").then((mod) => setChart(() => mod.TrainingDaysPerWeekChart));
  }, []);

  if (data.length === 0) {
    return <EmptyState label="No training data" />;
  }

  if (!Chart) {
    return <LoadingState label="Loading chart..." />;
  }

  return <Chart data={data} />;
}
