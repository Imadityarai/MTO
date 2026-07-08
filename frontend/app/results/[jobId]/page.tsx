"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkJobStatus, JobStatusResponse } from "../../../lib/api";
import { SummaryCards } from "../../../components/SummaryCards";
import { MTOTable } from "../../../components/MTOTable";
import { Loader2, AlertCircle, Download } from "lucide-react";

export default function ResultsPage({ params }: { params: { jobId: string } }) {
  const router = useRouter();
  const { jobId } = params;
  const [job, setJob] = useState<JobStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const pollStatus = async () => {
      try {
        const data = await checkJobStatus(jobId);
        setJob(data);

        if (data.status === "completed" || data.status === "error") {
          clearInterval(intervalId);
        }
      } catch (err: any) {
        setError(err.message || "Failed to check status.");
        clearInterval(intervalId);
      }
    };

    pollStatus();
    intervalId = setInterval(pollStatus, 2000);

    return () => clearInterval(intervalId);
  }, [jobId]);

  if (error) {
    return (
      <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-hidden items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-red-200 p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Error Processing Job</h2>
          <p className="text-slate-600 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="w-full bg-slate-900 text-white rounded-lg py-2 font-medium hover:bg-slate-800 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!job || job.status === "processing") {
    return (
      <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-hidden items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Processing Drawing...</h2>
        <p className="text-slate-500 mt-2 text-center max-w-sm">
          Our AI pipeline is analyzing the isometric drawing. This usually takes 5-15 seconds.
        </p>
      </div>
    );
  }

  if (job.status === "error") {
    return (
      <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-hidden items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-red-200 p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Extraction Failed</h2>
          <p className="text-slate-600 mb-6">{job.error || "An unknown error occurred."}</p>
          <button
            onClick={() => router.push("/")}
            className="w-full bg-slate-900 text-white rounded-lg py-2 font-medium hover:bg-slate-800 transition"
          >
            Try Another File
          </button>
        </div>
      </div>
    );
  }

  const mto = job.mto;
  if (!mto) return null;

  const meta = mto?.drawing_meta || {};

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-hidden">
      {/* Top Navigation Bar */}
      <nav className="h-14 bg-[#0F172A] text-white flex items-center justify-between px-6 shrink-0 border-b border-slate-700">
        <div className="flex items-center gap-4">
          <div className="bg-blue-500 p-1.5 rounded cursor-pointer" onClick={() => router.push("/")}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </div>
          <span className="font-bold tracking-tight text-lg cursor-pointer" onClick={() => router.push("/")}>
            ISO-GEN <span className="text-blue-400 font-normal">v2.4</span>
          </span>
          <div className="h-4 w-px bg-slate-700 mx-2"></div>
          <div className="flex items-center text-xs font-mono text-slate-400">
            JOB_ID: <span className="text-emerald-400 ml-2 uppercase truncate max-w-[200px]">{jobId}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push("/")}
            className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 rounded border border-slate-600 transition-colors"
          >
            NEW UPLOAD
          </button>
          <a
            href={`/api/mto/${jobId}/csv`}
            download
            className="px-4 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 rounded font-semibold transition-colors flex items-center gap-2"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT CSV
          </a>
        </div>
      </nav>

      {/* Main Content Layout */}
      <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
        
        {/* Top Section: Drawing & Meta */}
        <div className="h-[320px] flex gap-4 shrink-0">
          {/* Drawing Preview Container */}
          <div className="w-2/3 bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="px-3 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Drawing Preview: {meta.drawing_no ? `${meta.drawing_no}.PDF` : 'UPLOADED_FILE'}
              </span>
              <div className="flex gap-1 items-center">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                <span className="text-[10px] font-medium text-emerald-600">VISION PIPELINE ACTIVE</span>
              </div>
            </div>
            <div className="flex-1 bg-slate-900 relative flex items-center justify-center p-2 overflow-hidden">
              <img 
                src={`/api/mto/${jobId}/image`} 
                alt="Isometric Drawing Preview"
                className="max-w-full max-h-full object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.parentElement!.innerHTML = '<div class="text-center text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mx-auto mb-2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg><p>PDF / Document Preview Not Available</p></div>';
                }}
              />
            </div>
          </div>

          {/* Metadata & Summary Cards */}
          <div className="w-1/3 flex flex-col gap-4 overflow-hidden">
            {/* Metadata Card */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4 shrink-0">
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">Title Block Extraction</h3>
              <div className="grid grid-cols-2 gap-y-3">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase">Line Number</label>
                  <span className="text-xs font-mono font-bold truncate block">{meta.line_number || "-"}</span>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase">Revision</label>
                  <span className="text-xs font-mono font-bold truncate block">{meta.revision || "-"}</span>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase">Matl Class / NPS</label>
                  <span className="text-xs font-mono font-bold uppercase truncate block">
                    {meta.material_class || "-"} / {meta.nps || "-"}
                  </span>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase">Service</label>
                  <span className="text-xs font-mono font-bold truncate block">{meta.service || "-"}</span>
                </div>
              </div>
            </div>
            
            <SummaryCards summary={mto.summary} />
          </div>
        </div>

        {/* Bottom Section: MTO Table */}
        <MTOTable items={mto.items} />
        
      </main>
    </div>
  );
}
