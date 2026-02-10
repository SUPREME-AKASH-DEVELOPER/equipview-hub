export interface EquipmentRow {
  "Equipment Name": string;
  Type: string;
  Flowrate: number;
  Pressure: number;
  Temperature: number;
}

export interface DatasetSummary {
  id: string;
  name: string;
  uploadedAt: string;
  rowCount: number;
  avgFlowrate: number;
  avgPressure: number;
  avgTemperature: number;
  typeDistribution: Record<string, number>;
}

export interface UploadedDataset {
  id: string;
  name: string;
  uploadedAt: string;
  data: EquipmentRow[];
  summary: DatasetSummary;
}
