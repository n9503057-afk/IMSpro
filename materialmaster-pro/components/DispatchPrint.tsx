
import React from 'react';
import { DispatchNote, Address } from '../types';

interface Props {
  dispatch: DispatchNote;
  customerAddress?: Address;
}

const DispatchPrint: React.FC<Props> = ({ dispatch, customerAddress }) => {
  return (
    <div className="bg-white p-12 text-slate-900 min-h-screen max-w-[210mm] mx-auto print:m-0 print:p-8 border border-slate-100">
      <div className="flex justify-between items-start border-b-4 border-indigo-600 pb-8 mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">DELIVERY CHALLAN</h1>
          <div className="mt-4 flex gap-8">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Dispatch No.</p>
              <p className="text-xl font-black">{dispatch.dispatchNumber}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Date</p>
              <p className="text-xl font-black">{dispatch.dispatchDate}</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-black text-indigo-600 flex items-center justify-end gap-2 tracking-tighter">
            ♻️ <span className="text-slate-900">MaterialMaster Pro</span>
          </h2>
          <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-widest">Finished Goods Dispatch Note</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-12">
        <div className="space-y-6">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Consignee (Bill To)</p>
            <p className="font-black text-lg">{dispatch.customerName}</p>
            {customerAddress && (
              <p className="text-xs text-slate-600 mt-1">
                {customerAddress.line1}<br/>
                {customerAddress.city}, {customerAddress.state} - {customerAddress.pincode}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">SO Reference</p>
               <p className="text-sm font-black text-slate-900">{dispatch.soNumber}</p>
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Invoice No.</p>
               <p className="text-sm font-black text-indigo-600">{dispatch.invoiceNumber}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 bg-slate-900 text-white p-8 rounded-3xl">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">Logistics Details</p>
            <div className="flex items-center gap-2 mt-2">
               <span className="text-2xl">🚛</span>
               <div>
                  <p className="text-lg font-black">{dispatch.vehicleNumber}</p>
                  <p className="text-[9px] text-indigo-400 font-bold uppercase">Authorized Carrier</p>
               </div>
            </div>
          </div>
          {dispatch.ewayBillNumber && (
            <div className="border-t border-slate-800 pt-4">
               <p className="text-[10px] font-black text-slate-500 uppercase mb-1 tracking-widest">E-Way Bill</p>
               <p className="text-lg font-mono font-black">{dispatch.ewayBillNumber}</p>
            </div>
          )}
        </div>
      </div>

      <table className="w-full text-left mb-12 border-collapse">
        <thead>
          <tr className="bg-slate-100 border-y border-slate-300">
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest">Product Description</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center">Material Code</th>
            <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-right">Qty Dispatched</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          <tr>
            <td className="px-4 py-8">
              <p className="font-black text-lg text-slate-900">{dispatch.materialName}</p>
              <p className="text-xs text-slate-500 font-medium">HSN Code verified and linked to invoice</p>
            </td>
            <td className="px-4 py-8 text-center font-mono font-bold text-slate-500">{dispatch.materialCode}</td>
            <td className="px-4 py-8 text-right">
               <span className="text-3xl font-black text-indigo-600">{dispatch.dispatchQuantity.toLocaleString()}</span>
               <span className="text-xs font-bold text-slate-400 ml-2 uppercase">{dispatch.uom}</span>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="mb-24 p-6 bg-slate-50 rounded-3xl border border-slate-200">
         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Declaration</p>
         <p className="text-[9px] text-slate-500 leading-relaxed italic">
            Certified that the particulars given above are true and correct and the amount indicated represents the price actually charged and there is no flow of additional consideration directly or indirectly from the buyer.
         </p>
      </div>

      <div className="mt-32 grid grid-cols-3 gap-12 text-center">
        <div>
           <div className="w-full h-px bg-slate-300 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Receiver's Seal & Sign</p>
        </div>
        <div>
           <div className="w-full h-px bg-slate-300 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Transporter Sign</p>
        </div>
        <div>
           <div className="w-full h-px bg-slate-300 mb-2"></div>
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">For MaterialMaster Pro</p>
           <p className="text-[8px] font-bold text-slate-400 mt-1">(Authorized Signatory)</p>
        </div>
      </div>
    </div>
  );
};

export default DispatchPrint;
