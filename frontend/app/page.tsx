"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadDropzone } from "../components/UploadDropzone";
import { uploadDrawing } from "../lib/api";
import { Loader2 } from "lucide-react";

export default function UploadPage() {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setIsUploading(true);
    setError(null);
    try {
      const jobId = await uploadDrawing(file);
      router.push(`/results/${jobId}`);
    } catch (err: any) {
      setError(err.message || "Failed to upload drawing.");
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-hidden">
      {/* Top Navigation Bar */}
      <nav className="h-14 bg-[#0F172A] text-white flex items-center justify-between px-6 shrink-0 border-b border-slate-700">
        <div className="flex items-center gap-4">
          <div className="bg-blue-500 p-1.5 rounded cursor-pointer" onClick={() => window.location.reload()}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </div>
          <span className="font-bold tracking-tight text-lg cursor-pointer" onClick={() => window.location.reload()}>
            ISO-GEN <span className="text-blue-400 font-normal">v2.4</span>
          </span>
          <div className="h-4 w-px bg-slate-700 mx-2"></div>
          <div className="flex items-center text-xs font-mono text-slate-400 uppercase">
            System Ready
          </div>
        </div>
      </nav>

      {/* Main Content Layout */}
      <main className="flex-1 flex flex-col p-4 overflow-auto">
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-2xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-4 uppercase">
              Isometric MTO Generator
            </h1>
            <p className="text-sm text-slate-500 mb-8 max-w-xl mx-auto uppercase tracking-wide">
              Upload a piping isometric drawing (PNG, JPG, or PDF) to automatically extract a structured Material Take-Off via Vision AI.
            </p>
            
            {isUploading ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 shadow-sm flex flex-col items-center justify-center min-h-[320px]">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                <p className="text-sm font-bold text-slate-700 uppercase tracking-wider">Uploading & Extracting MTO...</p>
                <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-wide">This may take 5-15 seconds depending on file complexity.</p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                <UploadDropzone onFileSelect={handleFileSelect} disabled={isUploading} />
              </div>
            )}

            {error && (
              <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm font-medium">
                {error}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
