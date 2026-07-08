import React from "react";

interface MTOTableProps {
  items: any[];
}

export function MTOTable({ items }: MTOTableProps) {
  if (!items || items.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col justify-center items-center h-full">
        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">No items found</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex-1 flex flex-col min-h-0">
      <div className="px-3 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Material Take-Off List</span>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">PT No.</th>
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</th>
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Description</th>
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">NPS</th>
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Qty</th>
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Unit</th>
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Material</th>
              <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {items.map((item, i) => (
              <tr key={i} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-4 py-2 text-xs font-medium text-slate-900">{item.item_no || "-"}</td>
                <td className="px-4 py-2">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-600">
                    {item.category || "-"}
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-slate-700">{item.description || "-"}</td>
                <td className="px-4 py-2 text-xs font-mono text-slate-600 text-center">{item.nps || "-"}</td>
                <td className="px-4 py-2 text-xs font-bold text-slate-900 text-right">{item.qty || "-"}</td>
                <td className="px-4 py-2 text-[10px] font-bold text-slate-500 text-center uppercase">{item.unit || "-"}</td>
                <td className="px-4 py-2 text-xs text-slate-600 truncate max-w-[120px]">{item.material || "-"}</td>
                <td className="px-4 py-2 text-[10px] text-slate-500 italic truncate max-w-[100px]">{item.remarks || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
