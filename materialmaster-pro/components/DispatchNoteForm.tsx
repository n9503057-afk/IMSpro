
import React, { useState, useEffect } from 'react';
import { DispatchNote, DispatchStatus, SalesOrder, InventoryItem, Category } from '../types';

interface Props {
  nextDNNumber: string;
  salesOrders: SalesOrder[];
  inventory: InventoryItem[];
  onSave: (dn: DispatchNote) => void;
  onCancel: () => void;
}

const DispatchNoteForm: React.FC<Props> = ({ nextDNNumber, salesOrders, inventory, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<DispatchNote>>({
    dispatchNumber: nextDNNumber,
    dispatchDate: new Date().toISOString().split('T')[0],
    status: DispatchStatus.POSTED,
    invoiceDate: new Date().toISOString().split('T')[0],
    dispatchQuantity: 0,
  });

  const [selectedSO, setSelectedSO] = useState<SalesOrder | null>(null);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (formData.soId) {
      const so = salesOrders.find(o => o.id === formData.soId);
      setSelectedSO(so || null);
      if (so) {
        setFormData(prev => ({
          ...prev,
          soNumber: so.soNumber,
          customerId: so.customerId,
          customerName: so.customerName
        }));
      }
    }
  }, [formData.soId, salesOrders]);

  useEffect(() => {
    if (selectedMaterialId && selectedSO) {
      const line = selectedSO.lineItems.find(li => li.id === selectedMaterialId);
      if (line) {
        setFormData(prev => ({
          ...prev,
          materialId: line.materialId,
          materialCode: line.materialCode,
          materialName: line.materialName,
          uom: line.uom,
          dispatchQuantity: line.quantity - line.dispatchedQuantity
        }));
      }
    }
  }, [selectedMaterialId, selectedSO]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.soId || !formData.materialId || (formData.dispatchQuantity || 0) <= 0) {
      setError("Please select order, product and provide quantity.");
      return;
    }

    const inv = inventory.find(i => i.materialId === formData.materialId);
    if (!inv || (formData.dispatchQuantity || 0) > inv.closingStock) {
      setError(`Insufficient FG Stock! Available: ${inv?.closingStock || 0}`);
      return;
    }

    const soLine = selectedSO?.lineItems.find(li => li.id === selectedMaterialId);
    if (soLine && (formData.dispatchQuantity || 0) > (soLine.quantity - soLine.dispatchedQuantity)) {
      setError(`Cannot dispatch more than remaining order quantity.`);
      return;
    }

    if (!formData.invoiceNumber) {
      setError("Invoice Number is mandatory for dispatch.");
      return;
    }

    onSave({
      ...formData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as DispatchNote);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase">New Dispatch/Delivery Note</h2>
          <p className="text-xs text-indigo-600 font-bold tracking-widest mt-1 uppercase">NO: {formData.dispatchNumber}</p>
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Dispatch Date</label>
          <input 
            type="date" 
            value={formData.dispatchDate} 
            onChange={e => setFormData({...formData, dispatchDate: e.target.value})}
            className="text-sm font-bold bg-transparent outline-none focus:text-indigo-600 text-right"
          />
        </div>
      </header>

      <form className="p-8 space-y-8" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Sales Order Link</label>
            <select
              value={formData.soId || ''}
              onChange={e => { setFormData({ ...formData, soId: e.target.value }); setSelectedMaterialId(''); }}
              className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
            >
              <option value="">Select Open Order...</option>
              {salesOrders.filter(o => o.status !== 'Draft' && o.status !== 'Fully Dispatched').map(o => (
                <option key={o.id} value={o.id}>{o.soNumber} - {o.customerName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Product (Order Line)</label>
            <select
              value={selectedMaterialId}
              onChange={e => setSelectedMaterialId(e.target.value)}
              disabled={!formData.soId}
              className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold disabled:bg-slate-50"
            >
              <option value="">Choose item to ship...</option>
              {selectedSO?.lineItems.filter(li => li.dispatchedQuantity < li.quantity).map(li => (
                <option key={li.id} value={li.id}>{li.materialCode} - {li.materialName} (Rem: {li.quantity - li.dispatchedQuantity})</option>
              ))}
            </select>
          </div>
        </div>

        {selectedSO && (
          <div className="bg-indigo-50/50 p-5 rounded-3xl border border-indigo-100 flex flex-wrap gap-8">
             <div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Shipping To</p>
                <p className="font-black text-indigo-900">{selectedSO.customerName}</p>
                <p className="text-xs text-indigo-600 font-mono mt-1">{selectedSO.deliveryAddress.line1}, {selectedSO.deliveryAddress.city}</p>
             </div>
             <div className="border-l border-indigo-200 pl-8">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Item Details</p>
                <p className="font-bold text-slate-800">{formData.materialName || '-'}</p>
                <p className="text-xs text-slate-500 font-mono">{formData.materialCode || '-'}</p>
             </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Dispatch Quantity</label>
              <div className="relative">
                 <input 
                  type="number" 
                  value={formData.dispatchQuantity} 
                  onChange={e => setFormData({ ...formData, dispatchQuantity: Number(e.target.value) })}
                  className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-black text-xl text-center"
                 />
                 <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-300 uppercase text-[10px]">{formData.uom}</span>
              </div>
           </div>
           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Vehicle Number</label>
              <input 
                type="text" 
                value={formData.vehicleNumber || ''} 
                onChange={e => setFormData({ ...formData, vehicleNumber: e.target.value.toUpperCase() })}
                className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                placeholder="MH 12 AB 1234"
              />
           </div>
           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Invoice Number</label>
              <input 
                type="text" 
                value={formData.invoiceNumber || ''} 
                onChange={e => setFormData({ ...formData, invoiceNumber: e.target.value.toUpperCase() })}
                className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
              />
           </div>
           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Invoice Date</label>
              <input 
                type="date" 
                value={formData.invoiceDate} 
                onChange={e => setFormData({ ...formData, invoiceDate: e.target.value })}
                className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
              />
           </div>
        </div>

        <div>
           <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">E-Way Bill Number (Optional)</label>
           <input 
             type="text" 
             value={formData.ewayBillNumber || ''} 
             onChange={e => setFormData({ ...formData, ewayBillNumber: e.target.value.toUpperCase() })}
             className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
             placeholder="12-digit numeric code"
           />
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-600 text-sm font-bold animate-bounce flex items-center gap-3">
             <span>🚫</span> {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="px-8 py-3.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all font-bold">Discard</button>
          <button type="submit" className="px-12 py-3.5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 font-black tracking-widest uppercase text-xs">Authorize Dispatch</button>
        </div>
      </form>
    </div>
  );
};

export default DispatchNoteForm;
