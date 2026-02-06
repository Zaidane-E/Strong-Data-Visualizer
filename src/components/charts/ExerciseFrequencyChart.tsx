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
import zoomPlugin from "chartjs-plugin-zoom";
import { Line } from "react-chartjs-2";
import type { ExerciseSetsPerWeek } from "@/domain/analytics/frequency";
import { formatNumber } from "@/utils/format";
import { fillMissingWeeks } from "@/utils/dates";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  zoomPlugin
);

type Props = {
  data: ExerciseSetsPerWeek[];
};

export function ExerciseFrequencyChart({ data }: Props) {
  const exerciseId = data[0]?.exerciseId ?? "";
  const filled = fillMissingWeeks(data, { exerciseId, setCount: 0 });
  const maxSets = Math.max(...filled.map((d) => d.setCount));

  const chartData = {
    labels: filled.map((d) => d.week),
    datasets: [
      {
        data: filled.map((d) => d.setCount),
        borderColor: "#18181b",
        backgroundColor: "rgba(24, 24, 27, 0.1)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointHitRadius: 20,
        pointHoverRadius: 5,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: "index",
        intersect: false,
        position: "nearest",
        caretPadding: 8,
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed.y;
            return val !== null ? `${formatNumber(val, { decimals: 0 })} sets` : "";
          },
        },
      },
      zoom: {
        pan: {
          enabled: true,
          mode: "x",
          threshold: 5,
        },
        zoom: {
          wheel: { enabled: true, speed: 0.1 },
          pinch: { enabled: true },
          mode: "x",
        },
        limits: {
          x: { min: "original", max: "original" },
          y: { min: 0, max: maxSets * 1.1 },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { maxTicksLimit: 8, font: { size: 10 } },
      },
      y: {
        min: 0,
        max: maxSets * 1.1,
        grid: { color: "#f4f4f5" },
        ticks: {
          font: { size: 10 },
          callback: (value) =>
            typeof value === "number" ? `${formatNumber(value, { decimals: 0 })} sets` : value,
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
