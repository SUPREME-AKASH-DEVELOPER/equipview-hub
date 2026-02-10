import { Activity, Gauge, Thermometer, Database } from "lucide-react";
import type { DatasetSummary } from "@/types/equipment";

interface SummaryCardsProps {
  summary: DatasetSummary;
}

const cards = [
  { key: "rowCount" as const, label: "Total Equipment", icon: Database, format: (v: number) => v.toString() },
  { key: "avgFlowrate" as const, label: "Avg Flowrate", icon: Activity, format: (v: number) => `${v} m³/h` },
  { key: "avgPressure" as const, label: "Avg Pressure", icon: Gauge, format: (v: number) => `${v} bar` },
  { key: "avgTemperature" as const, label: "Avg Temperature", icon: Thermometer, format: (v: number) => `${v} °C` },
];

export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, format }, i) => (
        <div
          key={key}
          className="animate-fade-in rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/30"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <Icon className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-foreground">{format(summary[key])}</p>
        </div>
      ))}
    </div>
  );
}
