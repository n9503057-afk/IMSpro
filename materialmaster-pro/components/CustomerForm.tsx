
import React, { useState } from 'react';
import { Customer, CustomerStatus, PriceList, Address } from '../types';
import { CUSTOMER_STATUSES, PRICE_LISTS } from '../constants';

interface Props {
  initialData?: Customer;
  nextCustomerCode: string;
  onSave: (customer: Customer) => void;
  onCancel: () => void;
}

const CustomerForm: React.FC<Props> = ({ initialData, nextCustomerCode, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Customer>>(
    initialData || {
      code: nextCustomerCode,
      status: CustomerStatus.ACTIVE,
      priceList: PriceList.STANDARD,
      creditDays: 30,
      creditLimit: 0,
      billingAddress: { line1: '', city: '', state: '', pincode: '' },
      shippingAddress: { line1: '', city: '', state: '', pincode: '' },
    }
  );

  const [activeTab, setActiveTab] = useState<'basic' | 'address' | 'financial'>('basic');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || crypto.randomUUID(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as Customer);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="border-b border-slate-100 flex overflow-x-auto bg-slate-50">
        {[
          { id: 'basic', label: 'Basic Info' },
          { id: 'address', label: 'Addresses' },
          { id: 'financial', label: 'Financial Details' }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-4 text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id 
              ? 'bg-white text-blue-600 border-b-2 border-blue-600' 
              : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {activeTab === 'basic' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Customer Code</label>
              <input type="text" value={formData.code} readOnly className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name</label>
              <input 
                type="text" 
                value={formData.name || ''} 
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Person</label>
              <input 
                type="text" 
                value={formData.contactPerson || ''} 
                onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <input 
                  type="text" 
                  value={formData.phone || ''} 
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                  type="email" 
                  value={formData.email || ''} 
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select 
                value={formData.status} 
                onChange={e => setFormData({ ...formData, status: e.target.value as CustomerStatus })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              >
                {CUSTOMER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}

        {activeTab === 'address' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-in slide-in-from-right-4 duration-300">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 border-b pb-2">Billing Address</h3>
              <input 
                placeholder="Street / Landmark"
                value={formData.billingAddress?.line1 || ''} 
                onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress!, line1: e.target.value } })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  placeholder="City"
                  value={formData.billingAddress?.city || ''} 
                  onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress!, city: e.target.value } })}
                  className="p-2 border border-slate-300 rounded-lg"
                />
                <input 
                  placeholder="State"
                  value={formData.billingAddress?.state || ''} 
                  onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress!, state: e.target.value } })}
                  className="p-2 border border-slate-300 rounded-lg"
                />
              </div>
              <input 
                placeholder="Pincode"
                value={formData.billingAddress?.pincode || ''} 
                onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress!, pincode: e.target.value } })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
              <button 
                type="button" 
                onClick={() => setFormData({ ...formData, shippingAddress: { ...formData.billingAddress! } })}
                className="text-xs text-blue-600 hover:underline"
              >
                Copy to Shipping Address
              </button>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 border-b pb-2">Shipping Address</h3>
              <input 
                placeholder="Street / Landmark"
                value={formData.shippingAddress?.line1 || ''} 
                onChange={e => setFormData({ ...formData, shippingAddress: { ...formData.shippingAddress!, line1: e.target.value } })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  placeholder="City"
                  value={formData.shippingAddress?.city || ''} 
                  onChange={e => setFormData({ ...formData, shippingAddress: { ...formData.shippingAddress!, city: e.target.value } })}
                  className="p-2 border border-slate-300 rounded-lg"
                />
                <input 
                  placeholder="State"
                  value={formData.shippingAddress?.state || ''} 
                  onChange={e => setFormData({ ...formData, shippingAddress: { ...formData.shippingAddress!, state: e.target.value } })}
                  className="p-2 border border-slate-300 rounded-lg"
                />
              </div>
              <input 
                placeholder="Pincode"
                value={formData.shippingAddress?.pincode || ''} 
                onChange={e => setFormData({ ...formData, shippingAddress: { ...formData.shippingAddress!, pincode: e.target.value } })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        )}

        {activeTab === 'financial' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4 duration-300">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">GST Number</label>
              <input 
                type="text" 
                value={formData.gstNumber || ''} 
                onChange={e => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">PAN Number</label>
              <input 
                type="text" 
                value={formData.panNumber || ''} 
                onChange={e => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Credit Days</label>
              <input 
                type="number" 
                value={formData.creditDays || 0} 
                onChange={e => setFormData({ ...formData, creditDays: Number(e.target.value) })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Credit Limit</label>
              <input 
                type="number" 
                value={formData.creditLimit || 0} 
                onChange={e => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Price List Assignment</label>
              <select 
                value={formData.priceList} 
                onChange={e => setFormData({ ...formData, priceList: e.target.value as PriceList })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              >
                {PRICE_LISTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-8 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-8 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 font-bold"
          >
            {initialData ? 'Update Customer' : 'Create Customer'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;
