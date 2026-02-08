
import React from 'react';
import { PurchaseOrder } from '../types';

interface Props {
  po: PurchaseOrder;
}

const POPrint: React.FC<Props> = ({ po }) => {
  return (
    <div className="bg-white p-12 text-slate-900 min-h-screen max-w-[210mm] mx-auto print:m-0 print:p-8">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8 mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">PURCHASE ORDER</h1>
          <div className="mt-4">
            <p className="text-xs uppercase font-bold text-slate-400">PO Number</p>
            <p className="text-xl font-black">{po.poNumber}</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-black text-blue-600 flex items-center justify-end gap-2">
            ♻️ <span className="text-slate-900">MaterialMaster Pro</span>
          </h2>
          <p className="text-sm text-slate-500 mt-2">123 Industrial Area, Phase II<br/>Mumbai, Maharashtra 400001<br/>GST: 27AAAAA0000A1Z5</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-12">
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vendor Details</p>
            <p className="font-bold text-lg">{po.vendorName}</p>
            <p className="text-sm leading-relaxed text-slate-600">
              {po.vendorAddress.line1}<br/>
              {po.vendorAddress.city}, {po.vendorAddress.state} - {po.vendorAddress.pincode}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Date</p>
            <p className="text-sm font-bold">{po.poDate}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Expected Delivery</p>
            <p className="text-sm font-bold">{po.deliveryDate}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Payment Terms</p>
            <p className="text-sm font-bold">{po.paymentTerms}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">PR Reference</p>
            <p className="text-sm font-bold">{po.prReference || 'Direct'}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full text-left mb-12">
        <thead>
          <tr className="bg-slate-900 text-white">
            <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest">Description</th>
            <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-center">HSN</th>
            <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-right">Qty</th>
            <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-center">UOM</th>
            <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-right">Rate</th>
            <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-right">Tax%</th>
            <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {po.lineItems.map(item => (
            <tr key={item.id}>
              <td className="px-4 py-4">
                <p className="font-bold text-sm">{item.materialName}</p>
                <p className="text-[10px] text-slate-500 font-mono">{item.materialCode}</p>
              </td>
              <td className="px-4 py-4 text-sm text-center font-mono">{item.hsnCode}</td>
              <td className="px-4 py-4 text-sm font-bold text-right">{item.quantity}</td>
              <td className="px-4 py-4 text-sm text-center">{item.uom}</td>
              <td className="px-4 py-4 text-sm text-right">{item.rate.toFixed(2)}</td>
              <td className="px-4 py-4 text-sm text-right">{item.taxPercent}%</td>
              <td className="px-4 py-4 text-sm font-bold text-right">{item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-12 mb-12">
        <div className="space-y-6">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Terms & Conditions</p>
            <div className="text-[10px] leading-relaxed text-slate-500 whitespace-pre-wrap">{po.terms}</div>
          </div>
          {po.instructions && (
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Special Instructions</p>
              <p className="text-[10px] text-slate-500">{po.instructions}</p>
            </div>
          )}
        </div>
        <div className="space-y-3 bg-slate-50 p-6 rounded-xl">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Gross Subtotal</span>
            <span className="font-bold">{po.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Tax Amount (GST)</span>
            <span className="font-bold">{po.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="h-px bg-slate-200 my-2"></div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-black uppercase tracking-tighter">Total Amount</span>
            <span className="text-2xl font-black">{po.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-end mt-24 border-t border-slate-100 pt-12">
        <div className="text-center">
          <div className="w-48 h-px bg-slate-300 mb-2 mx-auto"></div>
          <p className="text-[10px] uppercase font-bold text-slate-400">Vendor Signature</p>
        </div>
        <div className="text-center">
          <p className="text-xs font-black text-slate-900 mb-12">For MaterialMaster Pro</p>
          <div className="w-48 h-px bg-slate-300 mb-2 mx-auto"></div>
          <p className="text-[10px] uppercase font-bold text-slate-400">Authorized Signatory</p>
        </div>
      </div>
    </div>
  );
};

export default POPrint;
