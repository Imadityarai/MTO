import React, { useCallback, useState } from "react";
import { UploadCloud } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface UploadDropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export function UploadDropzone({ onFileSelect, disabled }: UploadDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  }, []);

  const validateAndSelect = (file: File) => {
    setError(null);
    if (file.size > 20 * 1024 * 1024) {
      setError("File exceeds 20MB limit.");
      return;
    }
    const validTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      setError("Invalid file type. Please upload a PNG, JPG, or PDF.");
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);
      if (disabled) return;
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        validateAndSelect(e.dataTransfer.files[0]);
      }
    },
    [disabled, onFileSelect]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto my-4">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "relative border border-dashed rounded-lg p-10 text-center transition-colors cursor-pointer",
          isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-slate-400 bg-slate-50",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <input
          type="file"
          accept=".png,.jpg,.jpeg,.pdf"
          onChange={handleChange}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        <UploadCloud className="mx-auto h-10 w-10 text-slate-400 mb-3" />
        <p className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-1">
          Drag & drop your isometric drawing
        </p>
        <p className="text-[10px] text-slate-500 mb-4 uppercase tracking-wide">
          or click to browse from your computer (PNG, JPG, PDF up to 20MB)
        </p>
        <button
          disabled={disabled}
          className="bg-slate-800 text-white px-6 py-2 rounded font-medium text-xs uppercase tracking-wider hover:bg-slate-700 transition-colors disabled:bg-slate-400"
        >
          Select File
        </button>
      </div>
      {error && (
        <p className="mt-4 text-xs text-red-600 text-center font-bold uppercase tracking-wider bg-red-50 py-2 px-4 rounded border border-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
