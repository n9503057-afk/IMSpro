
import React, { useState } from 'react';
import { Vendor, VendorType, VendorStatus, ContactPerson, Material, Address } from '../types';
import { VENDOR_TYPES, VENDOR_STATUSES } from '../constants';

interface Props {
  initialData?: Vendor;
  allMaterials: Material[];
  nextVendorCode: string;
  onSave: (vendor: Vendor) => void;
  onCancel: () => void;
}

const VendorForm: React.FC<Props> = ({ initialData, allMaterials, nextVendorCode, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Vendor>>(
    initialData || {
      code: nextVendorCode,
      status: VendorStatus.ACTIVE,
      type: VendorType.TYRE_SUPPLIER,
      paymentTerms: 30,
      creditLimit: 0,
      rating: 3,
      contacts: [],
      mappedMaterialIds: [],
      billingAddress: { line1: '', city: '', state: '', pincode: '' },
      shippingAddress: { line1: '', city: '', state: '', pincode: '' },
      bankDetails: { accountNo: '', ifsc: '', bankName: '', branch: '' }
    }
  );

  const [activeTab, setActiveTab] = useState<'basic' | 'address' | 'bank' | 'contacts' | 'materials'>('basic');

  const addContact = () => {
    const newContact: ContactPerson = {
      id: crypto.randomUUID(),
      name: '',
      role: '',
      phone: '',
      email: ''
    };
    setFormData({ ...formData, contacts: [...(formData.contacts || []), newContact] });
  };

  const updateContact = (id: string, field: keyof ContactPerson, value: string) => {
    setFormData({
      ...formData,
      contacts: formData.contacts?.map(c => c.id === id ? { ...c, [field]: value } : c)
    });
  };

  const removeContact = (id: string) => {
    setFormData({ ...formData, contacts: formData.contacts?.filter(c => c.id !== id) });
  };

  const toggleMaterial = (materialId: string) => {
    const current = formData.mappedMaterialIds || [];
    const updated = current.includes(materialId)
      ? current.filter(id => id !== materialId)
      : [...current, materialId];
    setFormData({ ...formData, mappedMaterialIds: updated });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: initialData?.id || crypto.randomUUID(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as Vendor);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="border-b border-slate-100 flex overflow-x-auto bg-slate-50">
        {[
          { id: 'basic', label: 'Basic Info' },
          { id: 'address', label: 'Addresses' },
          { id: 'bank', label: 'Bank Details' },
          { id: 'contacts', label: 'Contact Persons' },
          { id: 'materials', label: 'Material Mapping' }
        ].map(tab => (
          <button
            key={tab.id}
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
              <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Code</label>
              <input type="text" value={formData.code} readOnly className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Name</label>
              <input 
                type="text" 
                value={formData.name || ''} 
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Type</label>
              <select 
                value={formData.type} 
                onChange={e => setFormData({ ...formData, type: e.target.value as VendorType })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              >
                {VENDOR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select 
                value={formData.status} 
                onChange={e => setFormData({ ...formData, status: e.target.value as VendorStatus })}
                className="w-full p-2 border border-slate-300 rounded-lg"
              >
                {VENDOR_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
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
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Credit Days</label>
                <input 
                  type="number" 
                  value={formData.paymentTerms || 0} 
                  onChange={e => setFormData({ ...formData, paymentTerms: Number(e.target.value) })}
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
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Rating (1-5)</label>
              <input 
                type="range" min="1" max="5" 
                value={formData.rating || 3} 
                onChange={e => setFormData({ ...formData, rating: Number(e.target.value) })}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-slate-400 px-1 mt-1">
                <span>1 (Poor)</span>
                <span>5 (Excellent)</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'address' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-in slide-in-from-right-4 duration-300">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
                <span className="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                Billing Address
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Street / Landmark</label>
                <input 
                  type="text" 
                  value={formData.billingAddress?.line1 || ''} 
                  onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress!, line1: e.target.value } })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>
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
              <h3 className="font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
                <span className="bg-slate-100 text-slate-600 w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                Shipping Address
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Street / Landmark</label>
                <input 
                  type="text" 
                  value={formData.shippingAddress?.line1 || ''} 
                  onChange={e => setFormData({ ...formData, shippingAddress: { ...formData.shippingAddress!, line1: e.target.value } })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>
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

        {activeTab === 'bank' && (
          <div className="max-w-xl mx-auto space-y-4 animate-in slide-in-from-right-4 duration-300">
            <div className="bg-slate-50 p-6 rounded-xl border border-dashed border-slate-300">
               <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Bank Name</label>
                    <input 
                      type="text" 
                      value={formData.bankDetails?.bankName || ''} 
                      onChange={e => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, bankName: e.target.value } })}
                      className="w-full p-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Account Number</label>
                    <input 
                      type="text" 
                      value={formData.bankDetails?.accountNo || ''} 
                      onChange={e => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, accountNo: e.target.value } })}
                      className="w-full p-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">IFSC Code</label>
                      <input 
                        type="text" 
                        value={formData.bankDetails?.ifsc || ''} 
                        onChange={e => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, ifsc: e.target.value.toUpperCase() } })}
                        className="w-full p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Branch</label>
                      <input 
                        type="text" 
                        value={formData.bankDetails?.branch || ''} 
                        onChange={e => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, branch: e.target.value } })}
                        className="w-full p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800">Multiple Contact Persons</h3>
              <button 
                type="button" onClick={addContact}
                className="text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100"
              >
                + Add Contact
              </button>
            </div>
            {formData.contacts?.length === 0 ? (
              <div className="py-10 text-center text-slate-400 border rounded-lg border-dashed">No contacts added yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.contacts?.map((contact, idx) => (
                  <div key={contact.id} className="p-4 border border-slate-200 rounded-xl relative hover:border-blue-300 transition-colors bg-white shadow-sm">
                    <button 
                      type="button" onClick={() => removeContact(contact.id)}
                      className="absolute top-2 right-2 text-slate-300 hover:text-red-500"
                    >
                      🗑️
                    </button>
                    <div className="space-y-3">
                      <input 
                        placeholder="Name"
                        value={contact.name}
                        onChange={e => updateContact(contact.id, 'name', e.target.value)}
                        className="w-full font-bold text-slate-900 border-none outline-none focus:ring-0 p-0"
                      />
                      <input 
                        placeholder="Role/Designation"
                        value={contact.role}
                        onChange={e => updateContact(contact.id, 'role', e.target.value)}
                        className="w-full text-xs text-slate-500 border-none outline-none focus:ring-0 p-0"
                      />
                      <div className="pt-2 border-t space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs">📞</span>
                          <input 
                            placeholder="Phone"
                            value={contact.phone}
                            onChange={e => updateContact(contact.id, 'phone', e.target.value)}
                            className="w-full text-sm border-none outline-none focus:ring-0 p-0"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs">✉️</span>
                          <input 
                            placeholder="Email"
                            value={contact.email}
                            onChange={e => updateContact(contact.id, 'email', e.target.value)}
                            className="w-full text-sm border-none outline-none focus:ring-0 p-0"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'materials' && (
          <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
            <h3 className="font-bold text-slate-800">Map Materials to this Vendor</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {allMaterials.map(mat => (
                <label 
                  key={mat.id}
                  className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                    formData.mappedMaterialIds?.includes(mat.id)
                      ? 'bg-blue-50 border-blue-300 text-blue-900'
                      : 'hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <input 
                    type="checkbox"
                    checked={formData.mappedMaterialIds?.includes(mat.id)}
                    onChange={() => toggleMaterial(mat.id)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">{mat.name}</span>
                    <span className="text-[10px] text-slate-500 uppercase">{mat.code}</span>
                  </div>
                </label>
              ))}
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
            {initialData ? 'Update Vendor' : 'Create Vendor'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VendorForm;
