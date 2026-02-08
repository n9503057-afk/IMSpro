
import React, { useState, useEffect, useMemo } from 'react';
import { PurchaseOrder, POLineItem, POStatus, Material, UOMDefinition, User, Vendor, PurchaseRequisition } from '../types';
import { DEFAULT_PO_TERMS } from '../constants';

interface Props {
  initialData?: PurchaseOrder;
  materials: Material[];
  uoms: UOMDefinition[];
  vendors: Vendor[];
  requisitions: PurchaseRequisition[];
  currentUser: User;
  onSave: (po: PurchaseOrder, amendmentReason?: string) => void;
  onCancel: () => void;
  nextPONumber: string;
}

const POForm: React.FC<Props> = ({ 
  initialData, materials, uoms, vendors, requisitions, currentUser, onSave, onCancel, nextPONumber 
}) => {
  const [formData, setFormData] = useState<Partial<PurchaseOrder>>(
    initialData || {
      poNumber: nextPONumber,
      poDate: new Date().toISOString().split('T')[0],
      deliveryDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      paymentTerms: '30 Days Net',
      status: POStatus.DRAFT,
      lineItems: [],
      revision: 0,
      amendmentHistory: [],
      terms: DEFAULT_PO_TERMS,
      instructions: '',
    }
  );

  const [amendmentReason, setAmendmentReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-populate vendor address when vendor changes
  useEffect(() => {
    if (formData.vendorId) {
      const vendor = vendors.find(v => v.id === formData.vendorId);
      if (vendor) {
        setFormData(prev => ({
          ...prev,
          vendorName: vendor.name,
          vendorAddress: vendor.billingAddress,
          paymentTerms: `${vendor.paymentTerms} Days Net`
        }));
      }
    }
  }, [formData.vendorId, vendors]);

  // Create PO from Approved PR
  const handlePRLink = (prId: string) => {
    const pr = requisitions.find(r => r.id === prId);
    if (!pr) return;

    const items: POLineItem[] = pr.lineItems.map(item => {
      const mat = materials.find(m => m.id === item.materialId);
      return {
        id: crypto.randomUUID(),
        materialId: item.materialId,
        materialCode: mat?.code || '',
        materialName: mat?.name || '',
        hsnCode: mat?.hsnCode || '',
        quantity: item.quantity,
        receivedQuantity: 0,
        uom: uoms.find(u => u.id === mat?.uomId)?.symbol || '',
        rate: item.estimatedPrice,
        taxPercent: 18, // Default 18%
        amount: item.quantity * item.estimatedPrice,
        deliverySchedule: pr.requiredDate
      };
    });

    setFormData(prev => ({
      ...prev,
      prReference: pr.prNumber,
      lineItems: items
    }));
  };

  const addLineItem = () => {
    const newItem: POLineItem = {
      id: crypto.randomUUID(),
      materialId: '',
      materialCode: '',
      materialName: '',
      hsnCode: '',
      quantity: 1,
      receivedQuantity: 0,
      uom: '',
      rate: 0,
      taxPercent: 18,
      amount: 0,
      deliverySchedule: formData.deliveryDate || ''
    };
    setFormData(prev => ({ ...prev, lineItems: [...(prev.lineItems || []), newItem] }));
  };

  const updateLineItem = (id: string, updates: Partial<POLineItem>) => {
    setFormData(prev => {
      const items = prev.lineItems?.map(item => {
        if (item.id === id) {
          const updated = { ...item, ...updates };
          // If code changed, fetch other details
          if (updates.materialCode) {
            const mat = materials.find(m => m.code === updates.materialCode);
            if (mat) {
              updated.materialId = mat.id;
              updated.materialName = mat.name;
              updated.hsnCode = mat.hsnCode;
              updated.uom = uoms.find(u => u.id === mat.uomId)?.symbol || '';
            }
          }
          updated.amount = updated.quantity * updated.rate;
          return updated;
        }
        return item;
      });
      return { ...prev, lineItems: items };
    });
  };

  const removeLineItem = (id: string) => {
    setFormData(prev => ({ ...prev, lineItems: prev.lineItems?.filter(i => i.id !== id) }));
  };

  const totals = useMemo(() => {
    const gross = formData.lineItems?.reduce((sum, i) => sum + i.amount, 0) || 0;
    const tax = formData.lineItems?.reduce((sum, i) => sum + (i.amount * i.taxPercent / 100), 0) || 0;
    return { gross, tax, total: gross + tax };
  }, [formData.lineItems]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.vendorId) newErrors.vendor = "Vendor is required";
    if (!formData.lineItems?.length) newErrors.items = "Add at least one item";
    if (initialData && !amendmentReason) newErrors.reason = "Amendment reason is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = (status: POStatus) => {
    if (validate()) {
      onSave({
        ...formData,
        id: initialData?.id || crypto.randomUUID(),
        status,
        grossAmount: totals.gross,
        taxAmount: totals.tax,
        totalValue: totals.total,
        createdBy: initialData?.createdBy || currentUser.id,
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as PurchaseOrder, amendmentReason);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {initialData ? `Amend Purchase Order #${formData.poNumber}` : 'Create Purchase Order'}
          </h2>
          {initialData && <p className="text-xs text-blue-600 font-bold">Revision {formData.revision}</p>}
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">PO Date</label>
          <input 
            type="date" 
            value={formData.poDate} 
            onChange={e => setFormData({...formData, poDate: e.target.value})}
            className="text-sm font-bold bg-transparent outline-none focus:text-blue-600 text-right"
          />
        </div>
      </header>

      <form className="p-8 space-y-8" onSubmit={e => e.preventDefault()}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Vendor Name</label>
            <select
              value={formData.vendorId || ''}
              onChange={e => setFormData({...formData, vendorId: e.target.value})}
              className={`w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 ${errors.vendor ? 'border-rose-500' : 'border-slate-300'}`}
            >
              <option value="">Select Vendor...</option>
              {vendors.map(v => <option key={v.id} value={v.id}>{v.name} ({v.code})</option>)}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">PR Reference (Link)</label>
            <select
              value={formData.prReference || ''}
              onChange={e => {
                const pr = requisitions.find(r => r.prNumber === e.target.value);
                if (pr) handlePRLink(pr.id);
              }}
              className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Direct PO (No PR)</option>
              {requisitions.filter(r => r.status === 'Approved').map(r => (
                <option key={r.id} value={r.prNumber}>{r.prNumber} - {r.department}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Expected Delivery</label>
            <input 
              type="date" 
              value={formData.deliveryDate} 
              onChange={e => setFormData({...formData, deliveryDate: e.target.value})}
              className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {formData.vendorAddress && (
          <div className="bg-blue-50/50 p-4 rounded-xl text-xs border border-blue-100 grid grid-cols-2 gap-4">
            <div>
              <p className="font-bold text-blue-900/50 uppercase mb-1 tracking-tighter">Ship To / Bill To (Vendor Address)</p>
              <p className="text-blue-900 font-medium">{formData.vendorAddress.line1}</p>
              <p className="text-blue-900 font-medium">{formData.vendorAddress.city}, {formData.vendorAddress.state} - {formData.vendorAddress.pincode}</p>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-blue-900/50 uppercase mb-1 tracking-tighter">Payment Terms</label>
              <input 
                type="text" 
                value={formData.paymentTerms || ''} 
                onChange={e => setFormData({...formData, paymentTerms: e.target.value})}
                className="w-full bg-transparent p-1 border-b border-blue-200 outline-none focus:border-blue-400 text-blue-900 font-bold"
              />
            </div>
          </div>
        )}

        {/* Line Items Table */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
             <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Purchase Items</h3>
             <button 
              type="button" 
              onClick={addLineItem}
              className="text-xs bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-bold"
             >
               + Add Line Item
             </button>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">Code</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">Description</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">HSN</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">Qty</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">UOM</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">Rate</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">Tax %</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase">Amount</th>
                  <th className="px-3 py-3 font-bold text-slate-500 uppercase"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {formData.lineItems?.length === 0 ? (
                  <tr><td colSpan={9} className="p-8 text-center text-slate-400">No items added.</td></tr>
                ) : (
                  formData.lineItems?.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-2 py-3">
                        <input 
                          type="text" 
                          list="mat-list"
                          value={item.materialCode}
                          onChange={e => updateLineItem(item.id, { materialCode: e.target.value })}
                          className="w-24 p-1.5 border border-slate-200 rounded outline-none focus:ring-1 focus:ring-blue-500 font-mono text-xs"
                          placeholder="Code..."
                        />
                        <datalist id="mat-list">
                          {materials.map(m => <option key={m.id} value={m.code}>{m.name}</option>)}
                        </datalist>
                      </td>
                      <td className="px-2 py-3">
                        <input 
                          type="text" 
                          value={item.materialName}
                          readOnly
                          className="w-full p-1.5 bg-slate-50 border border-slate-100 rounded text-slate-500 text-xs"
                        />
                      </td>
                      <td className="px-2 py-3 w-20">
                        <input type="text" value={item.hsnCode} readOnly className="w-full p-1.5 bg-slate-50 border border-slate-100 rounded text-slate-500 text-xs text-center" />
                      </td>
                      <td className="px-2 py-3 w-16">
                        <input 
                          type="number" 
                          value={item.quantity} 
                          onChange={e => updateLineItem(item.id, { quantity: Number(e.target.value) })}
                          className="w-full p-1.5 border border-slate-200 rounded outline-none text-right font-bold" 
                        />
                      </td>
                      <td className="px-2 py-3 w-14">
                        <input type="text" value={item.uom} readOnly className="w-full p-1.5 bg-slate-50 border border-slate-100 rounded text-slate-500 text-xs text-center" />
                      </td>
                      <td className="px-2 py-3 w-24">
                        <input 
                          type="number" 
                          value={item.rate} 
                          onChange={e => updateLineItem(item.id, { rate: Number(e.target.value) })}
                          className="w-full p-1.5 border border-slate-200 rounded outline-none text-right" 
                        />
                      </td>
                      <td className="px-2 py-3 w-16">
                        <input 
                          type="number" 
                          value={item.taxPercent} 
                          onChange={e => updateLineItem(item.id, { taxPercent: Number(e.target.value) })}
                          className="w-full p-1.5 border border-slate-200 rounded outline-none text-center" 
                        />
                      </td>
                      <td className="px-2 py-3 font-bold text-slate-700 text-right pr-4">
                        {item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-2 py-3 text-right">
                        <button onClick={() => removeLineItem(item.id)} className="text-slate-300 hover:text-rose-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity">🗑️</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-widest">Terms & Conditions</label>
              <textarea 
                value={formData.terms}
                onChange={e => setFormData({...formData, terms: e.target.value})}
                className="w-full p-3 border border-slate-200 rounded-xl h-24 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-widest">Special Instructions</label>
              <textarea 
                value={formData.instructions}
                onChange={e => setFormData({...formData, instructions: e.target.value})}
                className="w-full p-3 border border-slate-200 rounded-xl h-16 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {initialData && (
              <div>
                <label className="block text-xs font-bold text-rose-500 uppercase mb-2">Amendment Reason (Required)</label>
                <textarea 
                  value={amendmentReason}
                  onChange={e => setAmendmentReason(e.target.value)}
                  placeholder="Explain why this PO is being revised..."
                  className={`w-full p-3 border rounded-xl h-16 text-sm outline-none ${errors.reason ? 'border-rose-500 ring-1 ring-rose-200' : 'border-slate-300 focus:ring-2 focus:ring-rose-500'}`}
                />
              </div>
            )}
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-3xl flex flex-col justify-between shadow-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 text-blue-500/10 text-8xl font-black pointer-events-none group-hover:scale-110 transition-transform duration-700">TOTAL</div>
             <div className="space-y-4 relative z-10">
                <div className="flex justify-between items-center text-slate-400">
                   <span className="text-xs uppercase font-bold tracking-widest">Gross Amount</span>
                   <span className="font-mono text-lg">{totals.gross.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-slate-400">
                   <span className="text-xs uppercase font-bold tracking-widest">Tax Amount</span>
                   <span className="font-mono text-lg">{totals.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="h-px bg-slate-800 my-4"></div>
                <div className="flex justify-between items-end">
                   <span className="text-sm uppercase font-black text-blue-400 tracking-tighter">Total PO Value</span>
                   <div className="text-right">
                      <span className="text-3xl font-black font-mono">{totals.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      <p className="text-[10px] text-slate-500 mt-1">Inclusive of GST</p>
                   </div>
                </div>
             </div>
             
             <div className="flex gap-3 mt-8 relative z-10">
               <button 
                type="button" 
                onClick={onCancel}
                className="flex-1 py-3 border border-slate-700 rounded-xl hover:bg-slate-800 transition-colors text-xs font-bold uppercase tracking-widest"
               >
                 Cancel
               </button>
               <button 
                type="button" 
                onClick={() => handleSave(POStatus.DRAFT)}
                className="flex-1 py-3 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors text-xs font-bold uppercase tracking-widest"
               >
                 Draft
               </button>
               <button 
                type="button" 
                onClick={() => handleSave(POStatus.SUBMITTED)}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/40 text-xs font-bold uppercase tracking-widest"
               >
                 {initialData ? 'Amend PO' : 'Submit PO'}
               </button>
             </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default POForm;
