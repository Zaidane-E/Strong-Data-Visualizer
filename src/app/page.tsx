"use client";

import { useState } from "react";
import type { StrongCSVRow } from "@/types/strongCSV";
import { parseCSV } from "@/services/csv/parseCSV";
import { UploadCSV } from "@/components/UploadCSV";
import { useWorkoutData } from "@/state/useWorkoutData";
import { ChartCard } from "@/components/charts/ChartCard";
import { VolumeOverTime } from "@/components/charts/VolumeOverTime";
import { OneRMProgress } from "@/components/charts/OneRMProgress";
import { MaxWeightProgress } from "@/components/charts/MaxWeightProgress";
import { MaxRepsProgress } from "@/components/charts/MaxRepsProgress";
import { ExerciseVolumeProgress } from "@/components/charts/ExerciseVolumeProgress";
import { ExerciseFrequency } from "@/components/charts/ExerciseFrequency";
import { TrainingDaysPerWeek } from "@/components/charts/TrainingDaysPerWeek";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; rows: StrongCSVRow[] };

function Card({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="rounded border border-zinc-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-medium text-zinc-700">{title}</h2>
      {children}
    </section>
  );
}

function Placeholder({ label }: { label: string }) {
  return (
    <div className="flex h-32 items-center justify-center rounded bg-zinc-50 text-xs text-zinc-400">
      {label}
    </div>
  );
}

function Summary({ rows }: { rows: StrongCSVRow[] }) {
  const data = useWorkoutData(rows);

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="rounded bg-zinc-50 p-4 text-center">
        <p className="text-2xl font-semibold text-zinc-900">{data.workouts.length}</p>
        <p className="text-xs text-zinc-500">Workouts</p>
      </div>
      <div className="rounded bg-zinc-50 p-4 text-center">
        <p className="text-2xl font-semibold text-zinc-900">{data.sets.length}</p>
        <p className="text-xs text-zinc-500">Sets</p>
      </div>
      <div className="rounded bg-zinc-50 p-4 text-center">
        <p className="text-2xl font-semibold text-zinc-900">{data.exercises.length}</p>
        <p className="text-xs text-zinc-500">Exercises</p>
      </div>
    </div>
  );
}

function Charts({ rows }: { rows: StrongCSVRow[] }) {
  const data = useWorkoutData(rows);

  return (
    <div className="grid grid-cols-1 gap-4">
      <ChartCard title="Volume Over Time" description="Daily training volume in kg">
        <VolumeOverTime data={data.volumeByDay} />
      </ChartCard>
      <ChartCard title="Exercise Volume" description="Daily volume per exercise over time">
        <ExerciseVolumeProgress data={data.volumeByDayByExercise} exercises={data.exercises} />
      </ChartCard>
      <ChartCard title="1RM Progress" description="Estimated one-rep max over time">
        <OneRMProgress data={data.dailyBest1RM} exercises={data.exercises} />
      </ChartCard>
      <ChartCard title="Max Weight Progress" description="Heaviest weight lifted per exercise over time">
        <MaxWeightProgress data={data.maxWeightByDay} exercises={data.exercises} />
      </ChartCard>
      <ChartCard title="Max Reps Progress" description="Most reps performed per exercise over time">
        <MaxRepsProgress data={data.maxRepsByDay} exercises={data.exercises} />
      </ChartCard>
      <ChartCard title="Exercise Frequency" description="Weekly sets per exercise over time">
        <ExerciseFrequency data={data.exerciseSetsPerWeek} exercises={data.exercises} />
      </ChartCard>
      <ChartCard title="Training Days" description="Distinct training days per week">
        <TrainingDaysPerWeek data={data.weeklyTrainingDays} />
      </ChartCard>
      <Placeholder label="Weekday heatmap" />
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState<State>({ status: "idle" });

  async function handleFileSelect(file: File) {
    setState({ status: "loading" });
    try {
      const rows = await parseCSV(file);
      setState({ status: "ready", rows });
    } catch (err) {
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Failed to parse CSV",
      });
    }
  }

  function handleReset() {
    setState({ status: "idle" });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Upload Area */}
      <Card title="Upload">
        {state.status === "idle" && (
          <UploadCSV onFileSelect={handleFileSelect} />
        )}
        {state.status === "loading" && (
          <p className="text-sm text-zinc-500">Loading...</p>
        )}
        {state.status === "error" && (
          <div className="space-y-2">
            <p className="text-sm text-red-600">{state.message}</p>
            <button
              onClick={handleReset}
              className="text-sm text-zinc-500 underline hover:text-zinc-700"
            >
              Try again
            </button>
          </div>
        )}
        {state.status === "ready" && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-600">CSV loaded successfully</p>
            <button
              onClick={handleReset}
              className="text-sm text-zinc-500 underline hover:text-zinc-700"
            >
              Upload different file
            </button>
          </div>
        )}
      </Card>

      {/* Summary Section */}
      <Card title="Summary">
        {state.status === "ready" ? (
          <Summary rows={state.rows} />
        ) : (
          <div className="grid grid-cols-3 gap-4">
            <Placeholder label="Total workouts" />
            <Placeholder label="Total sets" />
            <Placeholder label="Total exercises" />
          </div>
        )}
      </Card>

      {/* Charts Section */}
      <Card title="Charts">
        {state.status === "ready" ? (
          <Charts rows={state.rows} />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            <Placeholder label="Volume over time" />
            <Placeholder label="Exercise frequency" />
            <Placeholder label="1RM progress" />
            <Placeholder label="Weekday heatmap" />
          </div>
        )}
      </Card>
    </div>
  );
}
