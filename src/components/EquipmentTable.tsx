import type { EquipmentRow } from "@/types/equipment";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface EquipmentTableProps {
  data: EquipmentRow[];
}

export function EquipmentTable({ data }: EquipmentTableProps) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold text-foreground">Equipment Data</h3>
        <p className="text-xs text-muted-foreground">{data.length} records</p>
      </div>
      <div className="max-h-[400px] overflow-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-mono text-xs uppercase tracking-wider text-primary">Name</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-primary">Type</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-primary text-right">Flowrate</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-primary text-right">Pressure</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-primary text-right">Temp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, i) => (
              <TableRow key={i} className="border-border hover:bg-secondary/50">
                <TableCell className="font-mono text-sm">{row["Equipment Name"]}</TableCell>
                <TableCell>
                  <span className="inline-block rounded-sm bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary">
                    {row.Type}
                  </span>
                </TableCell>
                <TableCell className="text-right font-mono text-sm">{row.Flowrate}</TableCell>
                <TableCell className="text-right font-mono text-sm">{row.Pressure}</TableCell>
                <TableCell className="text-right font-mono text-sm">{row.Temperature}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
