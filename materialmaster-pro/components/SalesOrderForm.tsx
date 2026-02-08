
import React, { useState, useEffect } from 'react';
import { SalesOrder, SOLineItem, SOStatus, Customer, Material, InventoryItem, Category } from '../types';

interface Props {
  initialData?: SalesOrder;
  customers: Customer[];
  inventory: InventoryItem[];
  nextSONumber: string;
  onSave: (so: SalesOrder) => void;
  onCancel: () => void;
}

const SalesOrderForm: React.FC<Props> = ({ initialData, customers, inventory, nextSONumber, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<SalesOrder>>(
    initialData || {
      soNumber: nextSONumber,
      soDate: new Date().toISOString().split('T')[0],
      deliveryDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: SOStatus.DRAFT,
      lineItems: [],
      totalValue: 0,
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (formData.customerId) {
      const customer = customers.find(c => c.id === formData.customerId);
      if (customer) {
        setFormData(prev => ({
          ...prev,
          customerName: customer.name,
          deliveryAddress: customer.shippingAddress
        }));
      }
    }
  }, [formData.customerId, customers]);

  const addLineItem = () => {
    const newItem: SOLineItem = {
      id: crypto.randomUUID(),
      materialId: '',
      materialCode: '',
      materialName: '',
      quantity: 1,
      dispatchedQuantity: 0,
      uom: '',
      rate: 0,
      amount: 0,
    };
    setFormData(prev => ({ ...prev, lineItems: [...(prev.lineItems || []), newItem] }));
  };

  const updateLineItem = (id: string, updates: Partial<SOLineItem>) => {
    setFormData(prev => {
      const items = prev.lineItems?.map(item => {
        if (item.id === id) {
          const updated = { ...item, ...updates };
          if (updates.materialId) {
            const inv = inventory.find(i => i.materialId === updates.materialId);
            if (inv) {
              updated.materialCode = inv.materialCode;
              updated.materialName = inv.materialName;
              updated.uom = inv.uom;
            }
          }
          updated.amount = updated.quantity * updated.rate;
          return updated;
        }
        return item;
      });
      const total = items?.reduce((sum, i) => sum + i.amount, 0) || 0;
      return { ...prev, lineItems: items, totalValue: total };
    });
  };

  const removeLineItem = (id: string) => {
    setFormData(prev => {
      const items = prev.lineItems?.filter(i => i.id !== id);
      const total = items?.reduce((sum, i) => sum + i.amount, 0) || 0;
      return { ...prev, lineItems: items, totalValue: total };
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.customerId) newErrors.customer = "Customer is required";
    if (!formData.lineItems?.length) newErrors.items = "Add at least one item";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (status: SOStatus) => {
    if (validate()) {
      onSave({
        ...formData,
        id: initialData?.id || crypto.randomUUID(),
        status,
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as SalesOrder);
    }
  };

  const fgInventory = inventory.filter(i => i.category === Category.FINISHED_GOODS);

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase">New Sales Order</h2>
          <p className="text-xs text-blue-600 font-bold tracking-widest mt-1 uppercase">ID: {formData.soNumber}</p>
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Date</label>
          <input 
            type="date" 
            value={formData.soDate} 
            onChange={e => setFormData({...formData, soDate: e.target.value})}
            className="text-sm font-bold bg-transparent outline-none focus:text-blue-600 text-right"
          />
        </div>
      </header>

      <form className="p-8 space-y-8" onSubmit={e => e.preventDefault()}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Select Customer</label>
            <select
              value={formData.customerId || ''}
              onChange={e => setFormData({ ...formData, customerId: e.target.value })}
              className={`w-full p-3 border rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold ${errors.customer ? 'border-rose-500' : 'border-slate-200'}`}
            >
              <option value="">Select Customer...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Delivery Date</label>
            <input 
              type="date" 
              value={formData.deliveryDate} 
              onChange={e => setFormData({...formData, deliveryDate: e.target.value})}
              className="w-full p-3 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
            />
          </div>
        </div>

        {formData.deliveryAddress && (
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
            <p className="font-black text-slate-400 uppercase mb-1">Shipping Destination</p>
            <p className="font-bold text-slate-700">{formData.deliveryAddress.line1}, {formData.deliveryAddress.city}, {formData.deliveryAddress.state} - {formData.deliveryAddress.pincode}</p>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Product Requirements</h3>
            <button 
              type="button" 
              onClick={addLineItem}
              className="text-xs bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-lg font-bold"
            >
              + Add Line Item
            </button>
          </div>

          <div className="border border-slate-200 rounded-3xl overflow-hidden bg-white">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-400">Material / Product</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-400 text-center">Available Stock</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-400 text-center">Order Qty</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Unit Rate (₹)</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Amount (₹)</th>
                  <th className="px-4 py-4 text-[10px] font-black uppercase text-slate-400 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {formData.lineItems?.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400 text-sm font-bold">No products added. Click "+ Add Line Item" to start.</td></tr>
                ) : (
                  formData.lineItems?.map((item) => {
                    const inv = fgInventory.find(i => i.materialId === item.materialId);
                    return (
                      <tr key={item.id}>
                        <td className="px-4 py-4 w-1/3">
                          <select 
                            value={item.materialId}
                            onChange={e => updateLineItem(item.id, { materialId: e.target.value })}
                            className="w-full p-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm"
                          >
                            <option value="">Select Finished Good...</option>
                            {fgInventory.map(i => <option key={i.materialId} value={i.materialId}>{i.materialCode} - {i.materialName}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-4 text-center font-bold text-slate-500">
                          {inv ? `${inv.closingStock} ${inv.uom}` : '-'}
                        </td>
                        <td className="px-4 py-4 w-32">
                           <div className="relative">
                            <input 
                              type="number" 
                              value={item.quantity} 
                              onChange={e => updateLineItem(item.id, { quantity: Number(e.target.value) })}
                              className="w-full p-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-black text-center"
                            />
                            {item.uom && <span className="absolute right-2 top-2 text-[8px] font-black text-slate-300 uppercase">{item.uom}</span>}
                           </div>
                        </td>
                        <td className="px-4 py-4 w-32">
                          <input 
                            type="number" 
                            value={item.rate} 
                            onChange={e => updateLineItem(item.id, { rate: Number(e.target.value) })}
                            className="w-full p-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-right font-bold"
                          />
                        </td>
                        <td className="px-4 py-4 text-right font-black text-slate-800">
                           {item.amount.toLocaleString()}
                        </td>
                        <td className="px-4 py-4 text-right">
                           <button onClick={() => removeLineItem(item.id)} className="text-slate-300 hover:text-rose-600 transition-colors">🗑️</button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-slate-100">
           <div className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              Stock validation will occur during dispatch
           </div>
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Order Value</p>
              <p className="text-4xl font-black text-slate-900">₹{formData.totalValue?.toLocaleString()}</p>
           </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="px-8 py-3.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all font-bold">Discard</button>
          <button type="button" onClick={() => handleSubmit(SOStatus.DRAFT)} className="px-8 py-3.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-2xl hover:bg-slate-200 transition-all font-bold uppercase text-[10px]">Save Draft</button>
          <button type="button" onClick={() => handleSubmit(SOStatus.SUBMITTED)} className="px-12 py-3.5 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 font-black tracking-widest uppercase text-xs">Submit Order</button>
        </div>
      </form>
    </div>
  );
};

export default SalesOrderForm;
