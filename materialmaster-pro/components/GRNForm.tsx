
import React, { useState, useEffect } from 'react';
import { GRN, GRNStatus, ReceiptType, QCInspection, PurchaseOrder, GateEntry, User, Material } from '../types';

interface Props {
  initialData?: GRN;
  approvedInspections: QCInspection[];
  orders: PurchaseOrder[];
  gateEntries: GateEntry[];
  currentUser: User;
  nextGRNNumber: string;
  onSave: (grn: GRN, shouldPost: boolean) => void;
  onCancel: () => void;
}

const GRNForm: React.FC<Props> = ({ 
  initialData, approvedInspections, orders, gateEntries, currentUser, nextGRNNumber, onSave, onCancel 
}) => {
  const [formData, setFormData] = useState<Partial<GRN>>(
    initialData || {
      grnNumber: nextGRNNumber,
      grnDate: new Date().toISOString().split('T')[0],
      status: GRNStatus.SAVED,
      receivedBy: currentUser.name,
      receiptType: ReceiptType.FULL_RECEIPT,
      storageLocation: 'Main Warehouse',
      binLocation: 'A1-01',
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-populate from QC
  useEffect(() => {
    if (formData.qcId && !initialData) {
      const qc = approvedInspections.find(i => i.id === formData.qcId);
      if (qc) {
        const ge = gateEntries.find(e => e.id === qc.gateEntryId);
        const po = orders.find(o => o.poNumber === qc.poNumber);
        const poLine = po?.lineItems.find(li => li.materialId === qc.materialId);

        const amount = (qc.quantityAccepted || 0) * (poLine?.rate || 0);

        // Determine receipt type suggest
        let suggestedType = ReceiptType.PARTIAL_RECEIPT;
        if (qc.quantityAccepted >= (poLine?.quantity || 0)) {
          suggestedType = ReceiptType.FULL_RECEIPT;
        }

        setFormData(prev => ({
          ...prev,
          qcNumber: qc.qcNumber,
          gateEntryId: qc.gateEntryId,
          gateEntryNumber: qc.gateEntryNumber,
          poId: po?.id,
          poNumber: qc.poNumber,
          vendorId: po?.vendorId,
          vendorName: ge?.vendorName,
          invoiceNumber: ge?.challanNumber,
          invoiceDate: ge?.challanDate,
          materialId: qc.materialId,
          materialCode: qc.materialCode,
          materialName: qc.materialName,
          orderedQty: poLine?.quantity,
          receivedQty: qc.quantityReceived,
          acceptedQty: qc.quantityAccepted,
          rejectedQty: qc.quantityRejected,
          uom: poLine?.uom,
          rate: poLine?.rate,
          amount: amount,
          receiptType: suggestedType
        }));
      }
    }
  }, [formData.qcId, approvedInspections, gateEntries, orders, initialData]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.qcId) newErrors.qcId = "QC Reference is required";
    if (!formData.invoiceNumber) newErrors.invoiceNumber = "Invoice/Challan is required";
    if (!formData.storageLocation) newErrors.storageLocation = "Storage location is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAction = (post: boolean) => {
    if (validate()) {
      onSave({
        ...formData,
        id: initialData?.id || crypto.randomUUID(),
        status: post ? GRNStatus.POSTED : GRNStatus.SAVED,
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as GRN, post);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Good Receipt Note (GRN)</h2>
          <p className="text-xs text-emerald-600 font-bold tracking-widest mt-1 uppercase">ID: {formData.grnNumber}</p>
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">GRN Date</label>
          <input 
            type="date" 
            value={formData.grnDate} 
            onChange={e => setFormData({...formData, grnDate: e.target.value})}
            className="text-sm font-bold bg-transparent outline-none focus:text-emerald-600 text-right"
          />
        </div>
      </header>

      <form className="p-8 space-y-8" onSubmit={e => e.preventDefault()}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Select Approved QC</label>
            <select
              value={formData.qcId || ''}
              onChange={e => setFormData({ ...formData, qcId: e.target.value })}
              className={`w-full p-3 border rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all ${errors.qcId ? 'border-rose-500' : 'border-slate-200'}`}
              disabled={!!initialData}
            >
              <option value="">Select Inspected Material...</option>
              {approvedInspections.map(qc => (
                <option key={qc.id} value={qc.id}>{qc.qcNumber} - {qc.materialName} (PO: {qc.poNumber})</option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-tighter">Vendor</p>
             <p className="text-sm font-bold text-slate-700 truncate">{formData.vendorName || '-'}</p>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-tighter">Receiver</p>
             <p className="text-sm font-bold text-slate-700 truncate">{formData.receivedBy}</p>
          </div>
        </div>

        {formData.materialCode && (
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2">
              <div className="md:col-span-2 p-5 bg-emerald-50 rounded-3xl border border-emerald-100 flex flex-wrap gap-10">
                 <div>
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Receipt Item</p>
                    <p className="font-black text-emerald-900">{formData.materialName}</p>
                    <p className="text-xs font-bold text-emerald-600 font-mono uppercase">{formData.materialCode}</p>
                 </div>
                 <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                    <div>
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">PO Reference</p>
                       <p className="text-xs font-bold text-slate-800">{formData.poNumber}</p>
                    </div>
                    <div>
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Gate Entry</p>
                       <p className="text-xs font-bold text-slate-800">{formData.gateEntryNumber}</p>
                    </div>
                    <div>
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Invoice No.</p>
                       <p className="text-xs font-bold text-slate-800">{formData.invoiceNumber}</p>
                    </div>
                    <div>
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Inv Date</p>
                       <p className="text-xs font-bold text-slate-800">{formData.invoiceDate}</p>
                    </div>
                 </div>
              </div>
              <div className="p-5 bg-slate-900 text-white rounded-3xl flex flex-col justify-center gap-4">
                 <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Ordered Qty</span>
                    <span className="text-lg font-black text-slate-300">{formData.orderedQty} <span className="text-[10px] font-normal">{formData.uom}</span></span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">ACCEPTED QTY</span>
                    <span className="text-2xl font-black text-white">{formData.acceptedQty} <span className="text-xs font-normal text-slate-500">{formData.uom}</span></span>
                 </div>
              </div>
           </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Receipt Closing Strategy</label>
              <select
                value={formData.receiptType}
                onChange={e => setFormData({ ...formData, receiptType: e.target.value as ReceiptType })}
                className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
              >
                {Object.values(ReceiptType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <p className="text-[10px] text-slate-400 mt-2 italic">
                {formData.receiptType === ReceiptType.FULL_RECEIPT && 'Completes and closes the PO lines.'}
                {formData.receiptType === ReceiptType.PARTIAL_RECEIPT && 'Keeps PO open for remaining quantity.'}
                {formData.receiptType === ReceiptType.SHORT_RECEIPT && 'Closes PO despite quantity shortfall.'}
              </p>
           </div>

           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Batch / Lot Number</label>
              <input 
                type="text" 
                value={formData.batchNumber || ''} 
                onChange={e => setFormData({ ...formData, batchNumber: e.target.value.toUpperCase() })}
                placeholder="B-2024-XXX"
                className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
              />
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div>
                 <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">S. Location</label>
                 <input 
                   type="text" 
                   value={formData.storageLocation || ''} 
                   onChange={e => setFormData({ ...formData, storageLocation: e.target.value })}
                   className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                 />
              </div>
              <div>
                 <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Bin</label>
                 <input 
                   type="text" 
                   value={formData.binLocation || ''} 
                   onChange={e => setFormData({ ...formData, binLocation: e.target.value })}
                   className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                 />
              </div>
           </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex gap-10">
              <div>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Rate</p>
                 <p className="text-xl font-black text-slate-800">₹{formData.rate?.toLocaleString()}</p>
              </div>
              <div>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Line Amount</p>
                 <p className="text-xl font-black text-slate-800">₹{formData.amount?.toLocaleString()}</p>
              </div>
           </div>
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inventory Status</p>
              <span className="bg-slate-200 text-slate-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{formData.status}</span>
           </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-8 py-3.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all font-bold"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={() => handleAction(false)}
            className="px-8 py-3.5 bg-slate-800 text-white rounded-2xl hover:bg-slate-900 transition-all shadow-xl font-black tracking-widest uppercase text-[10px]"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleAction(true)}
            className="px-12 py-3.5 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 font-black tracking-widest uppercase text-xs"
          >
            Post to Inventory
          </button>
        </div>
      </form>
    </div>
  );
};

export default GRNForm;
