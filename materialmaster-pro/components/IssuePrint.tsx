
import React from 'react';
import { MaterialIssue } from '../types';

interface Props {
  issue: MaterialIssue;
}

const IssuePrint: React.FC<Props> = ({ issue }) => {
  return (
    <div className="bg-white p-12 text-slate-900 min-h-screen max-w-[210mm] mx-auto print:m-0 print:p-8 border border-slate-100 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-start border-b-4 border-rose-600 pb-8 mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">MATERIAL ISSUE NOTE</h1>
          <div className="mt-4 flex gap-8">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Issue Number</p>
              <p className="text-xl font-black">{issue.issueNumber}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Issue Date</p>
              <p className="text-xl font-black">{issue.issueDate}</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-black text-rose-600 flex items-center justify-end gap-2 tracking-tighter">
            ♻️ <span className="text-slate-900">MaterialMaster Pro</span>
          </h2>
          <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-widest">Production Consumption Voucher</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-12">
        <div className="space-y-6">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Issue Destination</p>
            <p className="font-black text-lg">{issue.issuedTo}</p>
            <p className="text-xs text-slate-500 font-mono mt-1">Cost Center: CC-PRODUCTION-MAIN</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Production Ref.</p>
               <p className="text-sm font-black text-slate-900">{issue.productionOrderNumber}</p>
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Authorization</p>
               <p className="text-sm font-black text-rose-600 uppercase">SIGNED & VERIFIED</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 bg-slate-900 text-white p-8 rounded-3xl">
          <div className="col-span-2">
            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Material Consumed</p>
            <p className="text-lg font-black text-white">{issue.materialName}</p>
            <p className="text-xs text-rose-400 font-mono mt-1 uppercase">{issue.materialCode}</p>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <table className="w-full text-left mb-12 border-collapse">
        <thead>
          <tr className="bg-slate-100 border-y border-slate-300">
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest">Quantity Description</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center">Opening Balance</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center">Issue Qty</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-right">Closing Balance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          <tr>
            <td className="px-4 py-6">
              <p className="font-bold text-slate-900">Current Stock Allocation</p>
              <p className="text-[10px] text-slate-500 mt-1 uppercase">Unit: {issue.uom}</p>
            </td>
            <td className="px-4 py-6 text-center font-bold text-slate-400">{issue.availableStock.toLocaleString()}</td>
            <td className="px-4 py-6 text-center">
               <span className="text-2xl font-black text-rose-600">{issue.quantity.toLocaleString()}</span>
            </td>
            <td className="px-4 py-6 text-right font-black text-slate-900">{issue.balanceStock.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>

      {/* Remarks */}
      <div className="mb-12 p-6 bg-slate-50 rounded-3xl border border-slate-200">
         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Consumption Purpose</p>
         <p className="text-sm text-slate-800 italic leading-relaxed">{issue.purpose || 'Material requested for production cycle usage.'}</p>
      </div>

      <div className="mt-32 grid grid-cols-3 gap-12 text-center">
        <div>
           <div className="w-full h-px bg-slate-300 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Issued By</p>
           <p className="text-xs font-bold text-slate-900 mt-1">{issue.issuedBy}</p>
        </div>
        <div>
           <div className="w-full h-px bg-slate-300 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Received By (Production)</p>
        </div>
        <div>
           <div className="w-full h-px bg-slate-300 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Stores Approval</p>
           <p className="text-xs font-bold text-slate-900 mt-1">{issue.approvedBy}</p>
        </div>
      </div>

      <div className="mt-12 p-4 bg-rose-50 rounded-xl border border-rose-100 text-center text-[10px] font-bold text-rose-700 uppercase tracking-[0.2em] print:hidden">
         Inventory Ledger Updated (Subtract Operation)
      </div>
    </div>
  );
};

export default IssuePrint;
