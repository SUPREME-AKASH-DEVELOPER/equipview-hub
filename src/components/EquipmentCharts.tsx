import type { EquipmentRow, DatasetSummary } from "@/types/equipment";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, ScatterChart, Scatter, Legend,
} from "recharts";

const COLORS = [
  "hsl(185, 70%, 50%)",
  "hsl(30, 80%, 55%)",
  "hsl(280, 60%, 55%)",
  "hsl(140, 60%, 45%)",
  "hsl(350, 65%, 55%)",
  "hsl(60, 70%, 50%)",
];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: "hsl(220, 18%, 10%)",
    border: "1px solid hsl(220, 15%, 18%)",
    borderRadius: "6px",
    fontSize: "12px",
    fontFamily: "JetBrains Mono, monospace",
    color: "hsl(200, 20%, 90%)",
  },
};

interface ChartProps {
  data: EquipmentRow[];
  summary: DatasetSummary;
}

export function EquipmentCharts({ data, summary }: ChartProps) {
  const pieData = Object.entries(summary.typeDistribution).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Bar chart - parameters by equipment */}
      <div className="animate-fade-in rounded-lg border border-border bg-card p-4" style={{ animationDelay: "100ms" }}>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Parameters by Equipment</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 18%)" />
            <XAxis
              dataKey="Equipment Name"
              tick={{ fill: "hsl(215, 15%, 50%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
              angle={-45}
              textAnchor="end"
              stroke="hsl(220, 15%, 18%)"
            />
            <YAxis tick={{ fill: "hsl(215, 15%, 50%)", fontSize: 10, fontFamily: "JetBrains Mono" }} stroke="hsl(220, 15%, 18%)" />
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11, fontFamily: "JetBrains Mono" }} />
            <Bar dataKey="Flowrate" fill="hsl(185, 70%, 50%)" radius={[2, 2, 0, 0]} />
            <Bar dataKey="Temperature" fill="hsl(30, 80%, 55%)" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie chart - type distribution */}
      <div className="animate-fade-in rounded-lg border border-border bg-card p-4" style={{ animationDelay: "200ms" }}>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Equipment Type Distribution</h3>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={{ stroke: "hsl(215, 15%, 50%)" }}
            >
              {pieData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Scatter chart - Pressure vs Temperature */}
      <div className="animate-fade-in rounded-lg border border-border bg-card p-4 lg:col-span-2" style={{ animationDelay: "300ms" }}>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Pressure vs Temperature Correlation</h3>
        <ResponsiveContainer width="100%" height={260}>
          <ScatterChart margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 18%)" />
            <XAxis
              dataKey="Pressure"
              name="Pressure"
              tick={{ fill: "hsl(215, 15%, 50%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
              stroke="hsl(220, 15%, 18%)"
              label={{ value: "Pressure (bar)", position: "insideBottom", offset: -2, fill: "hsl(215, 15%, 50%)", fontSize: 11 }}
            />
            <YAxis
              dataKey="Temperature"
              name="Temperature"
              tick={{ fill: "hsl(215, 15%, 50%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
              stroke="hsl(220, 15%, 18%)"
              label={{ value: "Temp (°C)", angle: -90, position: "insideLeft", offset: 15, fill: "hsl(215, 15%, 50%)", fontSize: 11 }}
            />
            <Tooltip {...tooltipStyle} cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={data} fill="hsl(185, 70%, 50%)" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
