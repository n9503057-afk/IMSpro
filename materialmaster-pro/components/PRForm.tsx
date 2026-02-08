
import React, { useState, useEffect } from 'react';
import { PurchaseRequisition, PRLineItem, PRStatus, Material, UOMDefinition, User, Department } from '../types';
import { DEPARTMENTS } from '../constants';

interface Props {
  initialData?: PurchaseRequisition;
  materials: Material[];
  uoms: UOMDefinition[];
  currentUser: User;
  onSave: (pr: PurchaseRequisition) => void;
  onCancel: () => void;
  nextPRNumber: string;
}

const PRForm: React.FC<Props> = ({ initialData, materials, uoms, currentUser, onSave, onCancel, nextPRNumber }) => {
  const [formData, setFormData] = useState<Partial<PurchaseRequisition>>(
    initialData || {
      prNumber: nextPRNumber,
      prDate: new Date().toISOString().split('T')[0],
      department: currentUser.department,
      requiredDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: PRStatus.DRAFT,
      lineItems: [],
      requesterId: currentUser.id
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const addLineItem = () => {
    const newItem: PRLineItem = {
      id: crypto.randomUUID(),
      materialId: '',
      quantity: 1,
      estimatedPrice: 0,
      remarks: ''
    };
    setFormData(prev => ({ ...prev, lineItems: [...(prev.lineItems || []), newItem] }));
  };

  const updateLineItem = (id: string, updates: Partial<PRLineItem>) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems?.map(item => item.id === id ? { ...item, ...updates } : item)
    }));
  };

  const removeLineItem = (id: string) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems?.filter(item => item.id !== id)
    }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.requiredDate) newErrors.requiredDate = "Required date is mandatory";
    if (!formData.lineItems?.length) newErrors.lineItems = "Add at least one item";
    
    formData.lineItems?.forEach((item, idx) => {
      if (!item.materialId) newErrors[`item_${idx}_mat`] = "Material is required";
      if (item.quantity <= 0) newErrors[`item_${idx}_qty`] = "Invalid qty";
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (status: PRStatus) => {
    if (validate()) {
      const total = formData.lineItems?.reduce((sum, item) => sum + (item.quantity * item.estimatedPrice), 0) || 0;
      onSave({
        ...formData,
        id: initialData?.id || crypto.randomUUID(),
        status,
        totalEstimatedValue: total,
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as PurchaseRequisition);
    }
  };

  const getMaterialDetails = (id: string) => {
    const mat = materials.find(m => m.id === id);
    if (!mat) return { name: '-', uom: '-' };
    const uom = uoms.find(u => u.id === mat.uomId)?.symbol || '-';
    return { name: mat.name, uom };
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden animate-in fade-in duration-300">
      <header className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {initialData ? 'Edit Purchase Requisition' : 'New Purchase Requisition'}
          </h2>
          <p className="text-xs text-slate-500 uppercase font-bold tracking-tight mt-1">{formData.prNumber}</p>
        </div>
        <div className="text-right">
          <div className="text-xs font-bold text-slate-400 uppercase">Requester</div>
          <div className="text-sm font-semibold">{currentUser.name}</div>
        </div>
      </header>

      <form onSubmit={e => e.preventDefault()} className="p-8 space-y-8">
        {/* Header Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">PR Date</label>
            <input 
              type="date" 
              value={formData.prDate} 
              readOnly 
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Department</label>
            <select 
              value={formData.department} 
              onChange={e => setFormData({ ...formData, department: e.target.value as Department })}
              className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Required Date</label>
            <input 
              type="date" 
              value={formData.requiredDate} 
              onChange={e => setFormData({ ...formData, requiredDate: e.target.value })}
              className={`w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 ${errors.requiredDate ? 'border-rose-500' : 'border-slate-300'}`}
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Material Requisitions</h3>
            <button 
              type="button" 
              onClick={addLineItem}
              className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
            >
              + Add Material
            </button>
          </div>
          
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/30">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase">Material</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase">UOM</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase">Qty</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase">Est. Price</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase">Total</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {formData.lineItems?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400 text-sm">No items added yet. Click "+ Add Material" to begin.</td>
                  </tr>
                ) : (
                  formData.lineItems?.map((item, idx) => {
                    const details = getMaterialDetails(item.materialId);
                    return (
                      <tr key={item.id} className="bg-white">
                        <td className="px-4 py-3 min-w-[200px]">
                          <select 
                            value={item.materialId}
                            onChange={e => updateLineItem(item.id, { materialId: e.target.value })}
                            className={`w-full p-1.5 text-sm border rounded outline-none focus:ring-1 focus:ring-blue-500 ${errors[`item_${idx}_mat`] ? 'border-rose-300' : 'border-slate-200'}`}
                          >
                            <option value="">Select Material...</option>
                            {materials.map(m => (
                              <option key={m.id} value={m.id}>{m.code} - {m.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500 font-medium">{details.uom}</td>
                        <td className="px-4 py-3 w-24">
                          <input 
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={e => updateLineItem(item.id, { quantity: Number(e.target.value) })}
                            className="w-full p-1.5 text-sm border border-slate-200 rounded outline-none"
                          />
                        </td>
                        <td className="px-4 py-3 w-32">
                          <input 
                            type="number"
                            value={item.estimatedPrice}
                            onChange={e => updateLineItem(item.id, { estimatedPrice: Number(e.target.value) })}
                            className="w-full p-1.5 text-sm border border-slate-200 rounded outline-none"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-slate-700">
                          {(item.quantity * item.estimatedPrice).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button 
                            type="button" 
                            onClick={() => removeLineItem(item.id)}
                            className="text-slate-300 hover:text-rose-500 transition-colors"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {formData.lineItems && formData.lineItems.length > 0 && (
                <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                  <tr>
                    <td colSpan={4} className="px-4 py-3 text-right text-xs text-slate-500 uppercase tracking-wider">Total Estimated Value</td>
                    <td colSpan={2} className="px-4 py-3 text-blue-600">
                      {formData.lineItems.reduce((s, i) => s + (i.quantity * i.estimatedPrice), 0).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          {errors.lineItems && <p className="text-rose-500 text-xs mt-2">{errors.lineItems}</p>}
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-4 pt-4">
           <div className="max-w-md w-full">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Specifications / Remarks</label>
              <textarea 
                placeholder="Any special requirements..."
                className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 h-24 text-sm"
              />
           </div>
           
           <div className="flex items-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors font-semibold"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(PRStatus.DRAFT)}
              className="px-6 py-2.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-200 transition-colors font-semibold"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(PRStatus.SUBMITTED)}
              className="px-8 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 font-bold"
            >
              Submit Requisition
            </button>
           </div>
        </div>
      </form>
    </div>
  );
};

export default PRForm;
