import { cn } from "@/lib/utils";

const roleStyles = {
  owner: "bg-amber-100 text-amber-800",
  admin: "bg-violet-100 text-violet-800",
  manager: "bg-blue-100 text-blue-800",
  member: "bg-slate-100 text-slate-700",
};

type BadgeProps = {
  children: React.ReactNode;
  variant?: keyof typeof roleStyles | "default";
  className?: string;
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        variant === "default" ? "bg-slate-100 text-slate-700" : roleStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
