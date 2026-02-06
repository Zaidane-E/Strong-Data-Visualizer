type Props = {
  label?: string;
};

export function LoadingState({ label = "Loading..." }: Props) {
  return (
    <div className="flex h-32 items-center justify-center text-sm text-zinc-500">
      {label}
    </div>
  );
}
