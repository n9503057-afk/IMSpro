
import React, { useState, useEffect, useMemo } from 'react';
import { QCInspection, QCStatus, GateEntry, GateEntryStatus, PurchaseOrder, User, Material, QCParameter, MaterialType } from '../types';
import { DEFAULT_QC_PARAMS, REJECTION_REASONS } from '../constants';

interface Props {
  initialData?: QCInspection;
  pendingEntries: GateEntry[];
  orders: PurchaseOrder[];
  materials: Material[];
  currentUser: User;
  nextQCNumber: string;
  onSave: (qc: QCInspection) => void;
  onCancel: () => void;
}

const QCInspectionForm: React.FC<Props> = ({ 
  initialData, pendingEntries, orders, materials, currentUser, nextQCNumber, onSave, onCancel 
}) => {
  const [formData, setFormData] = useState<Partial<QCInspection>>(
    initialData || {
      qcNumber: nextQCNumber,
      inspectionDate: new Date().toISOString().split('T')[0],
      status: QCStatus.APPROVED,
      inspectorId: currentUser.id,
      inspectorName: currentUser.name,
      quantityInspected: 0,
      quantityAccepted: 0,
      quantityRejected: 0,
      parameters: [],
      remarks: '',
      attachments: []
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  // When Gate Entry is selected, fetch associated PO and Material details
  useEffect(() => {
    if (formData.gateEntryId) {
      const ge = pendingEntries.find(e => e.id === formData.gateEntryId);
      if (ge) {
        const po = orders.find(o => o.id === ge.poId);
        // Find the first material for simplicity in this demo form. 
        // In a real system, a GE might have multiple lines matching PO lines.
        const poLine = po?.lineItems[0]; 
        const material = materials.find(m => m.id === poLine?.materialId);

        if (material) {
          const defaultParams = DEFAULT_QC_PARAMS[material.type] || [];
          const params: QCParameter[] = defaultParams.map(p => ({
            id: crypto.randomUUID(),
            name: p,
            expectedValue: 'Good/Standard',
            actualValue: '',
            isPassed: true
          }));

          setFormData(prev => ({
            ...prev,
            gateEntryNumber: ge.gateEntryNumber,
            poNumber: ge.poNumber,
            materialId: material.id,
            materialCode: material.code,
            materialName: material.name,
            quantityReceived: ge.netWeight, // Assuming netWeight is the quantity for simplicity
            quantityInspected: ge.netWeight,
            quantityAccepted: ge.netWeight,
            parameters: params
          }));
        }
      }
    }
  }, [formData.gateEntryId, pendingEntries, orders, materials]);

  const updateParameter = (id: string, updates: Partial<QCParameter>) => {
    setFormData(prev => ({
      ...prev,
      parameters: prev.parameters?.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  };

  const handleQtyChange = (field: 'inspected' | 'accepted' | 'rejected', value: number) => {
    setFormData(prev => {
      const updates: any = {};
      const total = prev.quantityReceived || 0;
      
      if (field === 'inspected') {
        updates.quantityInspected = Math.min(value, total);
      } else if (field === 'accepted') {
        updates.quantityAccepted = Math.min(value, total);
        updates.quantityRejected = total - updates.quantityAccepted;
      } else if (field === 'rejected') {
        updates.quantityRejected = Math.min(value, total);
        updates.quantityAccepted = total - updates.quantityRejected;
      }

      // Auto-update status based on rejection
      if (updates.quantityRejected > 0 && updates.quantityRejected < total) {
        updates.status = QCStatus.PARTIAL_APPROVAL;
      } else if (updates.quantityRejected === total) {
        updates.status = QCStatus.REJECTED;
      } else {
        updates.status = QCStatus.APPROVED;
      }

      return { ...prev, ...updates };
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.gateEntryId) newErrors.gateEntryId = "Gate Entry is required";
    if ((formData.quantityInspected || 0) <= 0) newErrors.qty = "Invalid inspection quantity";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData,
        id: initialData?.id || crypto.randomUUID(),
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as QCInspection);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Quality Inspection Report</h2>
          <p className="text-xs text-purple-600 font-bold tracking-widest mt-1 uppercase">NO: {formData.qcNumber}</p>
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Inspection Date</label>
          <input 
            type="date" 
            value={formData.inspectionDate} 
            onChange={e => setFormData({...formData, inspectionDate: e.target.value})}
            className="text-sm font-bold bg-transparent outline-none focus:text-purple-600 text-right"
          />
        </div>
      </header>

      <form className="p-8 space-y-8" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-xs font-black text-slate-500 uppercase mb-2">Reference Gate Entry</label>
            <select
              value={formData.gateEntryId || ''}
              onChange={e => setFormData({ ...formData, gateEntryId: e.target.value })}
              className={`w-full p-3 border rounded-2xl outline-none focus:ring-2 focus:ring-purple-500 transition-all ${errors.gateEntryId ? 'border-rose-500' : 'border-slate-200'}`}
              disabled={!!initialData}
            >
              <option value="">Select Inbound Vehicle Entry...</option>
              {pendingEntries.map(ge => (
                <option key={ge.id} value={ge.id}>{ge.gateEntryNumber} - {ge.vendorName} ({ge.vehicleNumber})</option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Inspector</p>
             <p className="text-sm font-bold text-slate-700">{formData.inspectorName}</p>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Status</p>
             <span className="text-xs font-black text-purple-600 uppercase">{formData.status}</span>
          </div>
        </div>

        {formData.materialCode && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2">
             <div className="md:col-span-2 p-4 bg-purple-50 rounded-2xl border border-purple-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">📦</div>
                <div>
                   <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Material Under Inspection</p>
                   <p className="font-black text-purple-900">{formData.materialName}</p>
                   <p className="text-xs font-bold text-purple-500 font-mono">{formData.materialCode} • PO: {formData.poNumber}</p>
                </div>
             </div>
             <div className="p-4 bg-slate-900 text-white rounded-2xl flex flex-col justify-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Received Weight/Qty</p>
                <p className="text-2xl font-black">{formData.quantityReceived?.toLocaleString()} <span className="text-xs font-normal text-slate-500 uppercase">KG</span></p>
             </div>
          </div>
        )}

        {/* Inspection Parameters */}
        <div className="space-y-4">
           <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
             <span className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px]">1</span>
             Quality Parameters Checklist
           </h3>
           <div className="border border-slate-200 rounded-3xl overflow-hidden bg-white">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Parameter</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Expected</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Actual Finding</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {formData.parameters?.length === 0 ? (
                    <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-400 text-sm italic">Please select a Gate Entry to load material checklist.</td></tr>
                  ) : (
                    formData.parameters?.map(p => (
                      <tr key={p.id}>
                        <td className="px-6 py-4 text-sm font-bold text-slate-700">{p.name}</td>
                        <td className="px-6 py-4 text-xs text-slate-400 font-medium">{p.expectedValue}</td>
                        <td className="px-6 py-4">
                          <input 
                            type="text" 
                            value={p.actualValue} 
                            onChange={e => updateParameter(p.id, { actualValue: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-1 focus:ring-purple-500"
                            placeholder="Describe finding..."
                          />
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => updateParameter(p.id, { isPassed: !p.isPassed })}
                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition-all border ${p.isPassed ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'}`}
                          >
                            {p.isPassed ? 'Passed' : 'Failed'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
           </div>
        </div>

        {/* Quantities & Decision */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
           <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px]">2</span>
                Inventory Verdict
              </h3>
              <div className="grid grid-cols-3 gap-4">
                 <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Qty Inspected</label>
                    <input 
                      type="number" 
                      value={formData.quantityInspected} 
                      onChange={e => handleQtyChange('inspected', Number(e.target.value))}
                      className="w-full p-3 border border-slate-200 rounded-2xl font-black text-center"
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-emerald-500 uppercase mb-2">Qty Accepted</label>
                    <input 
                      type="number" 
                      value={formData.quantityAccepted} 
                      onChange={e => handleQtyChange('accepted', Number(e.target.value))}
                      className="w-full p-3 border border-emerald-200 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-center"
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-rose-500 uppercase mb-2">Qty Rejected</label>
                    <input 
                      type="number" 
                      value={formData.quantityRejected} 
                      onChange={e => handleQtyChange('rejected', Number(e.target.value))}
                      className="w-full p-3 border border-rose-200 bg-rose-50 text-rose-700 rounded-2xl font-black text-center"
                    />
                 </div>
              </div>
              {formData.quantityRejected! > 0 && (
                <div className="animate-in slide-in-from-left-2 duration-300">
                   <label className="block text-xs font-black text-rose-500 uppercase mb-2 tracking-widest">Rejection Reason</label>
                   <select
                     value={formData.rejectionReason || ''}
                     onChange={e => setFormData({ ...formData, rejectionReason: e.target.value })}
                     className="w-full p-3 border border-rose-200 rounded-2xl outline-none"
                   >
                     <option value="">Select Reason...</option>
                     {REJECTION_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                   </select>
                </div>
              )}
           </div>

           <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px]">3</span>
                Inspector Remarks & Media
              </h3>
              <textarea 
                value={formData.remarks || ''}
                onChange={e => setFormData({...formData, remarks: e.target.value})}
                placeholder="Detailed findings, internal notes, or follow-up instructions..."
                className="w-full p-4 border border-slate-200 rounded-3xl h-32 outline-none focus:ring-2 focus:ring-purple-500 text-sm"
              />
              <div className="flex items-center gap-4">
                 <button type="button" className="text-xs bg-slate-100 text-slate-600 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-200 transition-all font-bold">
                   📎 Attach Photos
                 </button>
                 <button type="button" className="text-xs bg-slate-100 text-slate-600 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-200 transition-all font-bold">
                   📄 Upload Lab Report
                 </button>
              </div>
           </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-8 py-3.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all font-bold"
          >
            Discard
          </button>
          <button
            type="submit"
            className="px-12 py-3.5 bg-purple-600 text-white rounded-2xl hover:bg-purple-700 transition-all shadow-xl shadow-purple-200 font-black tracking-widest uppercase text-xs"
          >
            {initialData ? 'Update Inspection' : 'Submit Inspection'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QCInspectionForm;
