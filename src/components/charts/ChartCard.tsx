type Props = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function ChartCard({ title, description, children }: Props) {
  return (
    <div className="flex flex-col gap-3 rounded border border-zinc-200 bg-white p-4">
      <div>
        <h3 className="text-sm font-medium text-zinc-700">{title}</h3>
        {description && (
          <p className="mt-1 text-xs text-zinc-400">{description}</p>
        )}
      </div>
      <div className="min-h-48">{children}</div>
    </div>
  );
}
