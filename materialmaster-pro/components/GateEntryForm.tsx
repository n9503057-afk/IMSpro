
import React, { useState, useEffect } from 'react';
import { GateEntry, GateEntryStatus, PurchaseOrder, POStatus, User } from '../types';

interface Props {
  initialData?: GateEntry;
  activeOrders: PurchaseOrder[];
  currentUser: User;
  nextGENumber: string;
  onSave: (ge: GateEntry) => void;
  onCancel: () => void;
}

const GateEntryForm: React.FC<Props> = ({ 
  initialData, activeOrders, currentUser, nextGENumber, onSave, onCancel 
}) => {
  const [formData, setFormData] = useState<Partial<GateEntry>>(
    initialData || {
      gateEntryNumber: nextGENumber,
      entryDate: new Date().toISOString().split('T')[0],
      entryTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      status: GateEntryStatus.PENDING_QC,
      registeredBy: currentUser.id,
      grossWeight: 0,
      tareWeight: 0,
      netWeight: 0,
      packagesCount: 0
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-populate from PO
  useEffect(() => {
    if (formData.poId) {
      const po = activeOrders.find(o => o.id === formData.poId);
      if (po) {
        const descriptions = po.lineItems.map(li => li.materialName).join(', ');
        setFormData(prev => ({
          ...prev,
          poNumber: po.poNumber,
          vendorName: po.vendorName,
          materialDescription: descriptions
        }));
      }
    }
  }, [formData.poId, activeOrders]);

  // Calculate Net Weight
  useEffect(() => {
    const gross = formData.grossWeight || 0;
    const tare = formData.tareWeight || 0;
    setFormData(prev => ({ ...prev, netWeight: Math.max(0, gross - tare) }));
  }, [formData.grossWeight, formData.tareWeight]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.poId) newErrors.poId = "PO selection is required";
    if (!formData.vehicleNumber) newErrors.vehicleNumber = "Vehicle number is required";
    if (!formData.driverName) newErrors.driverName = "Driver name is required";
    if (!formData.challanNumber) newErrors.challanNumber = "Challan number is required";
    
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
      } as GateEntry);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800">
            {initialData ? 'Edit Gate Entry' : 'Register Gate Entry'}
          </h2>
          <p className="text-xs text-blue-600 font-bold tracking-widest mt-1 uppercase">
            ID: {formData.gateEntryNumber}
          </p>
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Time</label>
          <div className="text-sm font-bold flex gap-2">
            <span>{formData.entryDate}</span>
            <span>{formData.entryTime}</span>
          </div>
        </div>
      </header>

      <form className="p-8 space-y-8" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* PO & Vendor */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Link to PO</label>
            <select
              value={formData.poId || ''}
              onChange={e => setFormData({ ...formData, poId: e.target.value })}
              className={`w-full p-3 border rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.poId ? 'border-rose-500' : 'border-slate-200'}`}
            >
              <option value="">Select Open PO...</option>
              {activeOrders.map(o => (
                <option key={o.id} value={o.id}>{o.poNumber} - {o.vendorName}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Vendor Name</label>
            <input 
              type="text" 
              value={formData.vendorName || ''} 
              readOnly 
              className="w-full p-3 bg-slate-50 border border-slate-100 rounded-2xl text-slate-500 font-bold"
            />
          </div>

          {/* Logistics */}
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Vehicle Number</label>
            <input 
              type="text" 
              value={formData.vehicleNumber || ''} 
              onChange={e => setFormData({ ...formData, vehicleNumber: e.target.value.toUpperCase() })}
              placeholder="MH 12 AB 1234"
              className={`w-full p-3 border rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.vehicleNumber ? 'border-rose-500' : 'border-slate-200'}`}
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Driver Name</label>
            <input 
              type="text" 
              value={formData.driverName || ''} 
              onChange={e => setFormData({ ...formData, driverName: e.target.value })}
              placeholder="Full Name"
              className={`w-full p-3 border rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.driverName ? 'border-rose-500' : 'border-slate-200'}`}
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Driver Phone</label>
            <input 
              type="tel" 
              value={formData.driverPhone || ''} 
              onChange={e => setFormData({ ...formData, driverPhone: e.target.value })}
              placeholder="+91..."
              className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Documentation */}
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Challan / Invoice No.</label>
            <input 
              type="text" 
              value={formData.challanNumber || ''} 
              onChange={e => setFormData({ ...formData, challanNumber: e.target.value.toUpperCase() })}
              className={`w-full p-3 border rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.challanNumber ? 'border-rose-500' : 'border-slate-200'}`}
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Challan Date</label>
            <input 
              type="date" 
              value={formData.challanDate || ''} 
              onChange={e => setFormData({ ...formData, challanDate: e.target.value })}
              className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">No. of Packages</label>
            <input 
              type="number" 
              min="0"
              value={formData.packagesCount || 0} 
              onChange={e => setFormData({ ...formData, packagesCount: Number(e.target.value) })}
              className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold"
            />
          </div>

          {/* Material Details */}
          <div className="lg:col-span-3">
             <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Material Description (from PO)</label>
             <textarea 
              value={formData.materialDescription || ''}
              readOnly
              className="w-full p-3 bg-slate-50 border border-slate-100 rounded-2xl text-slate-500 text-sm h-12 resize-none font-medium"
             />
          </div>
        </div>

        {/* Weights Section */}
        <div className="bg-slate-900 text-white p-8 rounded-3xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-8 text-blue-500/10 text-8xl font-black pointer-events-none group-hover:scale-110 transition-transform duration-700">WEIGHT</div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
              <div className="space-y-4">
                 <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Gross Weight (KG)</label>
                 <input 
                  type="number" 
                  value={formData.grossWeight}
                  onChange={e => setFormData({ ...formData, grossWeight: Number(e.target.value) })}
                  className="w-full bg-slate-800/50 border border-slate-700 p-4 rounded-2xl text-2xl font-black focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                 />
              </div>
              <div className="space-y-4">
                 <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Tare Weight (KG)</label>
                 <input 
                  type="number" 
                  value={formData.tareWeight}
                  onChange={e => setFormData({ ...formData, tareWeight: Number(e.target.value) })}
                  className="w-full bg-slate-800/50 border border-slate-700 p-4 rounded-2xl text-2xl font-black focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                 />
              </div>
              <div className="space-y-4 flex flex-col justify-end">
                 <label className="block text-xs font-black text-blue-400 uppercase tracking-widest">Calculated Net (KG)</label>
                 <div className="text-4xl font-black text-white">{formData.netWeight?.toLocaleString()}</div>
              </div>
           </div>
        </div>

        <div>
           <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Security Remarks</label>
           <textarea 
            value={formData.remarks || ''}
            onChange={e => setFormData({ ...formData, remarks: e.target.value })}
            placeholder="Condition of vehicle, security seal details, etc..."
            className="w-full p-4 border border-slate-200 rounded-3xl h-24 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
           />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-8 py-3.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all font-bold"
          >
            Discard
          </button>
          <button
            type="submit"
            className="px-12 py-3.5 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 font-black tracking-widest uppercase text-xs"
          >
            {initialData ? 'Update Registration' : 'Register Entry'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default GateEntryForm;
