import { Ticket, ShieldCheck, Building2, ChartNoAxesCombined } from "lucide-react";
import { Providers } from "@/app/providers";

const highlights = [
  {
    icon: Building2,
    title: "Organization-aware",
    description: "Every ticket, teammate, and report stays inside the right company.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    description: "Admins, team leads, and agents see exactly what they need.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Live operations",
    description: "Track workload and resolution trends across your field teams.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
        <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.22),transparent_34%),radial-gradient(circle_at_80%_70%,rgba(59,130,246,0.18),transparent_30%)]" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20">
                <Ticket className="h-6 w-6" />
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight">FieldDesk</p>
                <p className="text-xs text-slate-400">Field operations, organized.</p>
              </div>
            </div>

            <div className="mt-20 max-w-md">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-emerald-300">
                Expedition operations platform
              </p>
              <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">
                Keep every team, ticket, and trail on the same page.
              </h1>
              <p className="mt-5 text-base leading-7 text-slate-300">
                A secure workspace for trekking companies, rescue teams, and tour
                operators to coordinate support without crossing company boundaries.
              </p>
            </div>
          </div>

          <div className="relative space-y-5">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-4">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
                    <Icon className="h-4 w-4 text-emerald-300" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-5 sm:p-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.08),transparent_42%)]" />
          <div className="relative w-full max-w-md">{children}</div>
        </div>
      </div>
    </Providers>
  );
}
