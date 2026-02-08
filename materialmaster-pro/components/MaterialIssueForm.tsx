
import React, { useState, useEffect } from 'react';
import { MaterialIssue, InventoryItem, User } from '../types';

interface Props {
  inventory: InventoryItem[];
  currentUser: User;
  users: User[];
  nextIssueNumber: string;
  onSave: (issue: MaterialIssue) => void;
  onCancel: () => void;
}

const MaterialIssueForm: React.FC<Props> = ({ 
  inventory, currentUser, users, nextIssueNumber, onSave, onCancel 
}) => {
  const [formData, setFormData] = useState<Partial<MaterialIssue>>({
    issueNumber: nextIssueNumber,
    issueDate: new Date().toISOString().split('T')[0],
    issuedBy: currentUser.name,
    quantity: 0,
    purpose: '',
    issuedTo: 'Production',
    productionOrderNumber: '',
    approvedBy: ''
  });

  const [selectedInventory, setSelectedInventory] = useState<InventoryItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (formData.materialId) {
      const inv = inventory.find(i => i.materialId === formData.materialId);
      setSelectedInventory(inv || null);
      if (inv) {
        setFormData(prev => ({ 
          ...prev, 
          materialCode: inv.materialCode,
          materialName: inv.materialName,
          uom: inv.uom,
          availableStock: inv.closingStock
        }));
      }
    }
  }, [formData.materialId, inventory]);

  const handleQtyChange = (val: number) => {
    const qty = Math.max(0, val);
    const available = selectedInventory?.closingStock || 0;
    setFormData(prev => ({ 
      ...prev, 
      quantity: qty,
      balanceStock: Math.max(0, available - qty)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.materialId || (formData.quantity || 0) <= 0) {
      setError("Please select a material and enter a valid quantity.");
      return;
    }

    if (!formData.productionOrderNumber) {
      setError("Production Order Number is required.");
      return;
    }

    if (!formData.approvedBy) {
      setError("Authorized Approval is required.");
      return;
    }

    if (selectedInventory && (formData.quantity || 0) > selectedInventory.closingStock) {
      setError("Insufficient stock! Cannot issue more than available quantity.");
      return;
    }

    onSave({
      ...formData,
      id: crypto.randomUUID(),
      availableStock: selectedInventory?.closingStock || 0,
      balanceStock: (selectedInventory?.closingStock || 0) - (formData.quantity || 0),
      createdAt: new Date().toISOString()
    } as MaterialIssue);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Material Issue Voucher</h2>
          <p className="text-xs text-rose-600 font-bold tracking-widest mt-1 uppercase">NO: {formData.issueNumber}</p>
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Issue Date</label>
          <input 
            type="date" 
            value={formData.issueDate} 
            onChange={e => setFormData({...formData, issueDate: e.target.value})}
            className="text-sm font-bold bg-transparent outline-none focus:text-rose-600 text-right"
          />
        </div>
      </header>

      <form className="p-8 space-y-8" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Select Material From Stock</label>
            <select
              value={formData.materialId || ''}
              onChange={e => setFormData({ ...formData, materialId: e.target.value })}
              className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500 transition-all font-bold"
            >
              <option value="">Choose material...</option>
              {inventory.map(inv => (
                <option key={inv.materialId} value={inv.materialId}>
                  {inv.materialCode} - {inv.materialName} (Available: {inv.closingStock} {inv.uom})
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-tighter">Issued By</p>
             <p className="text-sm font-bold text-slate-700 truncate">{formData.issuedBy}</p>
          </div>
        </div>

        {selectedInventory && (
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2">
              <div className="md:col-span-2 p-5 bg-rose-50 rounded-3xl border border-rose-100 flex items-center gap-6">
                 <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm">🏭</div>
                 <div>
                    <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Consumption Request</p>
                    <p className="text-xl font-black text-rose-900">{selectedInventory.materialName}</p>
                    <p className="text-xs font-bold text-rose-600 font-mono uppercase">{selectedInventory.materialCode} • Location: {selectedInventory.storageLocation}</p>
                 </div>
              </div>
              <div className="p-5 bg-slate-900 text-white rounded-3xl flex flex-col justify-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">Available in Stores</p>
                 <p className="text-3xl font-black text-center">{selectedInventory.closingStock.toLocaleString()} <span className="text-xs font-normal text-slate-500 uppercase">{selectedInventory.uom}</span></p>
              </div>
           </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Issue Quantity</label>
              <div className="relative">
                 <input 
                  type="number" 
                  value={formData.quantity} 
                  onChange={e => handleQtyChange(Number(e.target.value))}
                  className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500 font-black text-xl text-center"
                 />
                 <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-300 uppercase text-[10px]">{selectedInventory?.uom}</span>
              </div>
           </div>

           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Prod. Order #</label>
              <input 
                type="text" 
                value={formData.productionOrderNumber || ''} 
                onChange={e => setFormData({ ...formData, productionOrderNumber: e.target.value.toUpperCase() })}
                className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500 font-bold"
                placeholder="PO-2024-XXXX"
              />
           </div>

           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Department/Cost Center</label>
              <input 
                type="text" 
                value={formData.issuedTo} 
                onChange={e => setFormData({ ...formData, issuedTo: e.target.value })}
                className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500 font-bold"
              />
           </div>

           <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Approved By</label>
              <select 
                value={formData.approvedBy || ''} 
                onChange={e => setFormData({ ...formData, approvedBy: e.target.value })}
                className="w-full p-4 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500 font-bold"
              >
                <option value="">Select Approver...</option>
                {users.map(u => <option key={u.id} value={u.name}>{u.name} ({u.role})</option>)}
              </select>
           </div>
        </div>

        <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Purpose / Remarks</label>
            <textarea 
              value={formData.purpose || ''} 
              onChange={e => setFormData({ ...formData, purpose: e.target.value })}
              className="w-full p-4 border border-slate-200 rounded-3xl h-24 outline-none focus:ring-2 focus:ring-rose-500 font-medium text-sm"
              placeholder="e.g. For production batch #104A..."
            />
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-600 text-sm font-bold animate-bounce flex items-center gap-3">
             <span>🚫</span> {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-8 py-3.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all font-bold"
          >
            Discard
          </button>
          <button
            type="submit"
            className="px-12 py-3.5 bg-rose-600 text-white rounded-2xl hover:bg-rose-700 transition-all shadow-xl shadow-rose-200 font-black tracking-widest uppercase text-xs"
          >
            Finalize Issue Voucher
          </button>
        </div>
      </form>
    </div>
  );
};

export default MaterialIssueForm;
