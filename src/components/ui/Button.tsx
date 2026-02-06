type Props = {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  type?: "button" | "submit";
};

const styles = {
  primary: "bg-zinc-900 text-white hover:bg-zinc-700",
  secondary: "border border-zinc-300 text-zinc-700 hover:bg-zinc-50",
  ghost: "text-zinc-500 underline hover:text-zinc-700",
};

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  type = "button",
}: Props) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded px-4 py-2 text-sm disabled:opacity-50 ${styles[variant]}`}
    >
      {children}
    </button>
  );
}
