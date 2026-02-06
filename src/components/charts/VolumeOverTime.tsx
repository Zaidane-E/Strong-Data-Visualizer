"use client";

import { useEffect, useState } from "react";
import type { DailyVolume } from "@/domain/analytics/volume";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";

type Props = {
  data: DailyVolume[];
};

export function VolumeOverTime({ data }: Props) {
  const [Chart, setChart] = useState<React.ComponentType<{ data: DailyVolume[] }> | null>(null);

  useEffect(() => {
    import("./VolumeOverTimeChart").then((mod) => setChart(() => mod.VolumeOverTimeChart));
  }, []);

  if (data.length === 0) {
    return <EmptyState label="No volume data" />;
  }

  if (!Chart) {
    return <LoadingState label="Loading chart..." />;
  }

  return <Chart data={data} />;
}
