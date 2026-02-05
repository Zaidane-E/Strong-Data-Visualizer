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

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Upload Area */}
      <Card title="Upload">
        <Placeholder label="CSV upload zone" />
      </Card>

      {/* Summary Section */}
      <Card title="Summary">
        <div className="grid grid-cols-3 gap-4">
          <Placeholder label="Total workouts" />
          <Placeholder label="Total sets" />
          <Placeholder label="Total exercises" />
        </div>
      </Card>

      {/* Charts Section */}
      <Card title="Charts">
        <div className="grid grid-cols-2 gap-4">
          <Placeholder label="Volume over time" />
          <Placeholder label="Exercise frequency" />
          <Placeholder label="1RM progress" />
          <Placeholder label="Weekday heatmap" />
        </div>
      </Card>
    </div>
  );
}
