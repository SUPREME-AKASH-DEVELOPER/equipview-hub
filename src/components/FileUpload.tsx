import { useCallback, useRef, useState } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";

interface FileUploadProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

export function FileUpload({ onFileSelected, isLoading }: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file?.name.endsWith(".csv")) onFileSelected(file);
    },
    [onFileSelected]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        relative cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-all duration-200
        ${dragOver ? "border-primary bg-primary/5 glow-primary" : "border-border hover:border-primary/50 hover:bg-secondary/30"}
        ${isLoading ? "pointer-events-none opacity-50" : ""}
      `}
    >
      <input ref={inputRef} type="file" accept=".csv" onChange={handleChange} className="hidden" />
      <div className="flex flex-col items-center gap-3">
        {isLoading ? (
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        ) : dragOver ? (
          <FileSpreadsheet className="h-10 w-10 text-primary" />
        ) : (
          <Upload className="h-10 w-10 text-muted-foreground" />
        )}
        <div>
          <p className="text-sm font-medium text-foreground">
            {isLoading ? "Processing..." : "Drop CSV file or click to upload"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Equipment data with columns: Name, Type, Flowrate, Pressure, Temperature</p>
        </div>
      </div>
    </div>
  );
}
