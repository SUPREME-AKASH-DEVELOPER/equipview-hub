import { Clock, ChevronRight } from "lucide-react";
import type { UploadedDataset } from "@/types/equipment";

interface HistoryProps {
  history: UploadedDataset[];
  onSelect: (dataset: UploadedDataset) => void;
  activeId?: string;
}

export function UploadHistory({ history, onSelect, activeId }: HistoryProps) {
  if (history.length === 0) return null;

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Upload History</h3>
        </div>
        <p className="text-xs text-muted-foreground">Last {history.length} uploads</p>
      </div>
      <div className="divide-y divide-border">
        {history.map((ds) => (
          <button
            key={ds.id}
            onClick={() => onSelect(ds)}
            className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-secondary/50 ${
              activeId === ds.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
            }`}
          >
            <div>
              <p className="font-mono text-sm text-foreground">{ds.name}</p>
              <p className="text-xs text-muted-foreground">
                {ds.summary.rowCount} rows · {new Date(ds.uploadedAt).toLocaleDateString()}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        ))}
      </div>
    </div>
  );
}
