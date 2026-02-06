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
import type { WeeklyTrainingDays } from "@/domain/analytics/frequency";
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
  data: WeeklyTrainingDays[];
};

export function TrainingDaysPerWeekChart({ data }: Props) {
  const filled = fillMissingWeeks(data, { days: 0 });
  const maxDays = Math.max(...filled.map((d) => d.days), 7);

  const chartData = {
    labels: filled.map((d) => d.week),
    datasets: [
      {
        data: filled.map((d) => d.days),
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
            return val !== null ? `${formatNumber(val, { decimals: 0 })} days` : "";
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
          y: { min: 0, max: maxDays * 1.1 },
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
        max: maxDays * 1.1,
        grid: { color: "#f4f4f5" },
        ticks: {
          font: { size: 10 },
          stepSize: 1,
          callback: (value) =>
            typeof value === "number" ? `${formatNumber(value, { decimals: 0 })} days` : value,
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
