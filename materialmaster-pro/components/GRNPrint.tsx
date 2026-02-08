
import React from 'react';
import { GRN } from '../types';

interface Props {
  grn: GRN;
}

const GRNPrint: React.FC<Props> = ({ grn }) => {
  return (
    <div className="bg-white p-12 text-slate-900 min-h-screen max-w-[210mm] mx-auto print:m-0 print:p-8">
      {/* Header */}
      <div className="flex justify-between items-start border-b-4 border-emerald-600 pb-8 mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">GOOD RECEIPT NOTE</h1>
          <div className="mt-4 flex gap-8">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">GRN Number</p>
              <p className="text-xl font-black">{grn.grnNumber}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">GRN Date</p>
              <p className="text-xl font-black">{grn.grnDate}</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-black text-emerald-600 flex items-center justify-end gap-2">
            ♻️ <span className="text-slate-900">MaterialMaster Pro</span>
          </h2>
          <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-widest">Inventory Management Module</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-12">
        <div className="space-y-6">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Vendor Details</p>
            <p className="font-bold text-lg">{grn.vendorName}</p>
            <p className="text-xs text-slate-500 font-mono mt-1">Vendor ID: {grn.vendorId}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Invoice / Challan</p>
               <p className="text-sm font-bold">{grn.invoiceNumber}</p>
               <p className="text-xs text-slate-500">{grn.invoiceDate}</p>
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Receipt Type</p>
               <p className="text-sm font-black text-emerald-600 uppercase">{grn.receiptType}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 bg-slate-900 text-white p-8 rounded-3xl">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">PO Reference</p>
            <p className="text-sm font-black">{grn.poNumber}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Gate Entry</p>
            <p className="text-sm font-black">{grn.gateEntryNumber}</p>
          </div>
          <div className="col-span-2">
            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">QC Verdict No.</p>
            <p className="text-sm font-black text-emerald-400">{grn.qcNumber}</p>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <table className="w-full text-left mb-12 border-collapse">
        <thead>
          <tr className="bg-slate-100 border-y border-slate-300">
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest">Material Detail</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center">Ordered</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center">Received</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center">Accepted</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-right">Rejected</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          <tr>
            <td className="px-4 py-6">
              <p className="font-black text-slate-900">{grn.materialName}</p>
              <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase">CODE: {grn.materialCode}</p>
            </td>
            <td className="px-4 py-6 text-center font-bold text-slate-400">{grn.orderedQty} {grn.uom}</td>
            <td className="px-4 py-6 text-center font-bold text-slate-600">{grn.receivedQty} {grn.uom}</td>
            <td className="px-4 py-6 text-center">
               <span className="text-xl font-black text-emerald-600">{grn.acceptedQty}</span>
               <span className="text-[10px] font-bold text-slate-400 ml-1 uppercase">{grn.uom}</span>
            </td>
            <td className="px-4 py-6 text-right font-black text-rose-500">{grn.rejectedQty} {grn.uom}</td>
          </tr>
        </tbody>
      </table>

      {/* Storage & Logistics */}
      <div className="grid grid-cols-2 gap-12 mb-12">
        <div className="grid grid-cols-2 gap-8 p-6 bg-slate-50 rounded-3xl">
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Storage Loc</p>
              <p className="text-sm font-bold text-slate-800">{grn.storageLocation}</p>
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Bin Location</p>
              <p className="text-sm font-bold text-slate-800">{grn.binLocation}</p>
           </div>
           <div className="col-span-2 border-t border-slate-200 pt-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Batch / Lot Number</p>
              <p className="text-lg font-black text-slate-900 font-mono">{grn.batchNumber || 'N/A'}</p>
           </div>
        </div>
        <div className="flex flex-col justify-center space-y-4 px-6 border-l border-slate-200">
           <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Base Rate</span>
              <span className="font-bold text-slate-800">₹{grn.rate.toLocaleString()} / {grn.uom}</span>
           </div>
           <div className="h-px bg-slate-200"></div>
           <div className="flex justify-between items-center">
              <span className="text-sm font-black uppercase text-slate-900 tracking-tighter">Inventory Valuation</span>
              <span className="text-2xl font-black text-slate-900">₹{grn.amount.toLocaleString()}</span>
           </div>
        </div>
      </div>

      <div className="mt-24 grid grid-cols-3 gap-12 text-center">
        <div>
           <div className="w-full h-px bg-slate-200 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Received By</p>
           <p className="text-xs font-bold text-slate-900 mt-1">{grn.receivedBy}</p>
        </div>
        <div>
           <div className="w-full h-px bg-slate-200 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Stores Manager</p>
        </div>
        <div>
           <div className="w-full h-px bg-slate-200 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Timestamp</p>
           <p className="text-[8px] text-slate-400 mt-1">{new Date().toLocaleString()}</p>
        </div>
      </div>

      <div className="mt-12 p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-center text-[10px] font-bold text-emerald-700 uppercase tracking-[0.2em] print:hidden">
         Posted to ERP Inventory Successfully
      </div>
    </div>
  );
};

export default GRNPrint;
