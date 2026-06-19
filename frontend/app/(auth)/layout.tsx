import { Sparkles, Users, Zap } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="relative hidden w-1/2 overflow-hidden border-r border-border bg-slate-50 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
              DS
            </div>
            <span className="text-lg font-semibold text-foreground">DevSprint</span>
          </div>
          <h1 className="mt-12 max-w-md text-4xl font-semibold leading-tight text-foreground">
            Ship faster with AI-powered team workspaces
          </h1>
          <p className="mt-4 max-w-sm text-muted">
            Plan sprints, assign tasks, and track progress — all in one place for
            software teams and freelancers.
          </p>
        </div>

        <div className="space-y-4">
          {[
            { icon: Zap, text: "AI sprint planning in seconds" },
            { icon: Users, text: "Multi-workspace team collaboration" },
            { icon: Sparkles, text: "Real-time progress analytics" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-sm text-muted">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white ring-1 ring-border">
                <Icon className="h-4 w-4 text-brand" />
              </div>
              {text}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-card px-6 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
