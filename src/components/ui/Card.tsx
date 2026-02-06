type Props = {
  title?: string;
  children: React.ReactNode;
};

export function Card({ title, children }: Props) {
  return (
    <section className="rounded border border-zinc-200 bg-white p-4">
      {title && (
        <h2 className="mb-3 text-sm font-medium text-zinc-700">{title}</h2>
      )}
      {children}
    </section>
  );
}
