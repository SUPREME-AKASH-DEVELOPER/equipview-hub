import { useState, useCallback, useEffect } from "react";
import { Beaker } from "lucide-react";
import { FileUpload } from "@/components/FileUpload";
import { SummaryCards } from "@/components/SummaryCards";
import { EquipmentTable } from "@/components/EquipmentTable";
import { EquipmentCharts } from "@/components/EquipmentCharts";
import { UploadHistory } from "@/components/UploadHistory";
import { parseCSV, computeSummary, saveDataset, getHistory } from "@/lib/csv-parser";
import type { EquipmentRow, UploadedDataset } from "@/types/equipment";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [data, setData] = useState<EquipmentRow[]>([]);
  const [activeDataset, setActiveDataset] = useState<UploadedDataset | null>(null);
  const [history, setHistory] = useState<UploadedDataset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const h = getHistory();
    setHistory(h);
    if (h.length > 0) {
      setActiveDataset(h[0]);
      setData(h[0].data);
    }
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      setIsLoading(true);
      try {
        const parsed = await parseCSV(file);
        if (parsed.length === 0) throw new Error("No data found");
        const summary = computeSummary(parsed, file.name);
        const dataset: UploadedDataset = {
          id: summary.id,
          name: file.name,
          uploadedAt: summary.uploadedAt,
          data: parsed,
          summary,
        };
        saveDataset(dataset);
        setData(parsed);
        setActiveDataset(dataset);
        setHistory(getHistory());
        toast({ title: "Upload successful", description: `${parsed.length} equipment records loaded.` });
      } catch {
        toast({ title: "Upload failed", description: "Could not parse CSV file.", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    },
    [toast]
  );

  const handleSelectHistory = (ds: UploadedDataset) => {
    setActiveDataset(ds);
    setData(ds.data);
  };

  const handleLoadSample = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/sample_equipment_data.csv");
      const blob = await res.blob();
      const file = new File([blob], "sample_equipment_data.csv", { type: "text/csv" });
      await handleFile(file);
    } catch {
      toast({ title: "Error", description: "Could not load sample data.", variant: "destructive" });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background grid-pattern">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 glow-primary">
              <Beaker className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground tracking-tight">ChemViz</h1>
              <p className="text-[11px] text-muted-foreground font-mono uppercase tracking-widest">Equipment Parameter Visualizer</p>
            </div>
          </div>
          <button
            onClick={handleLoadSample}
            disabled={isLoading}
            className="rounded-md border border-border bg-secondary px-3 py-1.5 font-mono text-xs text-secondary-foreground transition-colors hover:bg-secondary/80 hover:border-primary/30 disabled:opacity-50"
          >
            Load Sample Data
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Upload + History Row */}
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <FileUpload onFileSelected={handleFile} isLoading={isLoading} />
          </div>
          <div>
            <UploadHistory history={history} onSelect={handleSelectHistory} activeId={activeDataset?.id} />
          </div>
        </div>

        {/* Dashboard content */}
        {activeDataset && (
          <div className="space-y-6">
            <SummaryCards summary={activeDataset.summary} />
            <EquipmentCharts data={data} summary={activeDataset.summary} />
            <EquipmentTable data={data} />
          </div>
        )}

        {!activeDataset && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Beaker className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No data loaded</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Upload a CSV file or load sample data to get started</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
