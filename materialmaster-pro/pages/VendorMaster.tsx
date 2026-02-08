
import React, { useState } from 'react';
import { Vendor, VendorStatus, VendorType, Material } from '../types';
import VendorForm from '../components/VendorForm';

interface Props {
  vendors: Vendor[];
  materials: Material[];
  onAdd: (v: Vendor) => void;
  onUpdate: (v: Vendor) => void;
  onDelete: (id: string) => void;
  // Added canEdit property to Props interface
  canEdit: boolean;
}

const VendorMaster: React.FC<Props> = ({ vendors, materials, onAdd, onUpdate, onDelete, canEdit }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | undefined>();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase()) || 
                         v.code.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || v.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const generateNextCode = () => {
    const nextNum = vendors.length + 1;
    return `VEN-${nextNum.toString().padStart(4, '0')}`;
  };

  const handleEdit = (v: Vendor) => {
    // Check permission before editing
    if (!canEdit) return;
    setEditingVendor(v);
    setShowForm(true);
  };

  const handleSave = (v: Vendor) => {
    if (editingVendor) {
      onUpdate(v);
    } else {
      onAdd(v);
    }
    setShowForm(false);
    setEditingVendor(undefined);
  };

  const renderRating = (rating: number) => {
    return (
      <div className="flex text-amber-400">
        {[1, 2, 3, 4, 5].map(star => (
          <span key={star}>{star <= rating ? '★' : '☆'}</span>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Vendor Master</h1>
          <p className="text-slate-500 mt-1">Manage suppliers, service providers, and performance tracking.</p>
        </div>
        {/* Only show "Add New Vendor" button if user has edit permission */}
        {!showForm && canEdit && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2 w-fit"
          >
            <span className="text-xl">+</span> Add New Vendor
          </button>
        )}
      </header>

      {showForm ? (
        <VendorForm
          initialData={editingVendor}
          allMaterials={materials}
          nextVendorCode={generateNextCode()}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingVendor(undefined);
          }}
        />
      ) : (
        <>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Search Vendors</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Company Name, Code or GST..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <span className="absolute left-3 top-2.5">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Filter Status</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value={VendorStatus.ACTIVE}>Active</option>
                <option value={VendorStatus.INACTIVE}>Inactive</option>
                <option value={VendorStatus.BLOCKED}>Blocked</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Vendor</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Type</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">City</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Performance</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Credit (Days)</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVendors.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                        No vendors found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredVendors.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{v.name}</div>
                          <div className="text-[10px] font-mono text-blue-600 uppercase">{v.code}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{v.type}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{v.billingAddress?.city || '-'}</td>
                        <td className="px-6 py-4">{renderRating(v.rating)}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{v.paymentTerms} Days</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            v.status === VendorStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 
                            v.status === VendorStatus.BLOCKED ? 'bg-rose-100 text-rose-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {v.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {/* Only show action buttons if user has edit permission */}
                          {canEdit && (
                            <>
                              <button
                                onClick={() => handleEdit(v)}
                                className="text-slate-400 hover:text-blue-600 transition-colors p-1"
                                title="Edit"
                              >
                                ✏️
                              </button>
                              <button
                                onClick={() => { if(confirm('Delete this vendor?')) onDelete(v.id) }}
                                className="text-slate-400 hover:text-red-600 transition-colors p-1"
                                title="Delete"
                              >
                                🗑️
                              </button>
                            </>
                          )}
                          {!canEdit && <span className="text-slate-300 text-xs italic">Read Only</span>}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VendorMaster;
