import Papa from "papaparse";
import type { EquipmentRow, DatasetSummary, UploadedDataset } from "@/types/equipment";

export function parseCSV(file: File): Promise<EquipmentRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<EquipmentRow>(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (error) => reject(error),
    });
  });
}

export function computeSummary(data: EquipmentRow[], fileName: string): DatasetSummary {
  const id = crypto.randomUUID();
  const rowCount = data.length;

  const avgFlowrate = data.reduce((s, r) => s + r.Flowrate, 0) / rowCount;
  const avgPressure = data.reduce((s, r) => s + r.Pressure, 0) / rowCount;
  const avgTemperature = data.reduce((s, r) => s + r.Temperature, 0) / rowCount;

  const typeDistribution: Record<string, number> = {};
  data.forEach((r) => {
    typeDistribution[r.Type] = (typeDistribution[r.Type] || 0) + 1;
  });

  return {
    id,
    name: fileName,
    uploadedAt: new Date().toISOString(),
    rowCount,
    avgFlowrate: Math.round(avgFlowrate * 100) / 100,
    avgPressure: Math.round(avgPressure * 100) / 100,
    avgTemperature: Math.round(avgTemperature * 100) / 100,
    typeDistribution,
  };
}

const STORAGE_KEY = "equipment_history";
const MAX_HISTORY = 5;

export function saveDataset(dataset: UploadedDataset): void {
  const history = getHistory();
  history.unshift(dataset);
  if (history.length > MAX_HISTORY) history.pop();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function getHistory(): UploadedDataset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
