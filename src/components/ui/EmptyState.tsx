type Props = {
  label: string;
};

export function EmptyState({ label }: Props) {
  return (
    <div className="flex h-32 items-center justify-center rounded bg-zinc-50 text-xs text-zinc-400">
      {label}
    </div>
  );
}
