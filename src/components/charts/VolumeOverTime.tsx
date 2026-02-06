"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";
import type { ChartOptions } from "chart.js";
import { Line } from "react-chartjs-2";
import type { DailyVolume } from "@/domain/analytics/volume";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNumber } from "@/utils/format";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
);

type Props = {
  data: DailyVolume[];
};

export function VolumeOverTime({ data }: Props) {
  if (data.length === 0) {
    return <EmptyState label="No volume data" />;
  }
  
  console.log("VolumeOverTime data:", data);

  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));

  const chartData = {
    labels: sorted.map((d) => d.date),
    datasets: [
      {
        data: sorted.map((d) => d.totalVolumeKg),
        borderColor: "#18181b",
        backgroundColor: "rgba(24, 24, 27, 0.1)",
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed.y;
            return val !== null ? `${formatNumber(val, { decimals: 0 }).toLocaleString()} kg` : "";
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { maxTicksLimit: 8, font: { size: 10 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: "#f4f4f5" },
        ticks: {
          font: { size: 10 },
          callback: (value) =>
            typeof value === "number" ? `${formatNumber(value, { decimals: 0 }).toLocaleString()} kg` : value,
        },
      },
    },
  };

  return (
    <div className="h-48">
      <Line data={chartData} options={options} />
    </div>
  );
}
