import React from "react";

interface SummaryProps {
  summary: any;
}

export function SummaryCards({ summary }: SummaryProps) {
  return (
    <div className="grid grid-cols-3 gap-2 flex-1">
      <div className="bg-slate-50 border border-slate-200 rounded p-3 flex flex-col justify-center">
        <span className="text-[10px] text-slate-500 font-bold uppercase">Total Pipe</span>
        <span className="text-xl font-bold text-slate-800">
          {summary.total_pipe_length_m}
          <span className="text-xs text-slate-400 ml-1">M</span>
        </span>
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded p-3 flex flex-col justify-center">
        <span className="text-[10px] text-slate-500 font-bold uppercase">Fittings</span>
        <span className="text-xl font-bold text-slate-800">
          {summary.fittings?.toString().padStart(2, '0') || '00'}
          <span className="text-xs text-slate-400 ml-1">EA</span>
        </span>
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded p-3 flex flex-col justify-center">
        <span className="text-[10px] text-slate-500 font-bold uppercase">Valves</span>
        <span className="text-xl font-bold text-slate-800">
          {summary.valves?.toString().padStart(2, '0') || '00'}
          <span className="text-xs text-slate-400 ml-1">EA</span>
        </span>
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded p-3 flex flex-col justify-center">
        <span className="text-[10px] text-slate-500 font-bold uppercase">Flanges</span>
        <span className="text-xl font-bold text-slate-800">
          {summary.flanges?.toString().padStart(2, '0') || '00'}
          <span className="text-xs text-slate-400 ml-1">EA</span>
        </span>
      </div>
      <div className="bg-emerald-50 border border-emerald-100 rounded p-3 flex flex-col justify-center">
        <span className="text-[10px] text-emerald-600 font-bold uppercase">Bolts/Gskts</span>
        <span className="text-xl font-bold text-emerald-700">
          {Math.max(summary.bolt_sets || 0, summary.gaskets || 0).toString().padStart(2, '0')}
          <span className="text-xs text-emerald-500 ml-1">SET</span>
        </span>
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded p-3 flex flex-col justify-center">
        <span className="text-[10px] text-slate-500 font-bold uppercase">Welds</span>
        <span className="text-xl font-bold text-slate-800">
          {summary.field_welds?.toString().padStart(2, '0') || '00'}
          <span className="text-xs text-slate-400 ml-1">PTS</span>
        </span>
      </div>
    </div>
  );
}
