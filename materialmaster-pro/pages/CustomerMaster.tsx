
import React, { useState } from 'react';
import { Customer, CustomerStatus } from '../types';
import CustomerForm from '../components/CustomerForm';

interface Props {
  customers: Customer[];
  onAdd: (c: Customer) => void;
  onUpdate: (c: Customer) => void;
  onDelete: (id: string) => void;
  // Added canEdit property to Props interface
  canEdit: boolean;
}

const CustomerMaster: React.FC<Props> = ({ customers, onAdd, onUpdate, onDelete, canEdit }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>();
  const [search, setSearch] = useState('');

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  const generateNextCode = () => {
    const nextNum = customers.length + 1;
    return `CUS-${nextNum.toString().padStart(4, '0')}`;
  };

  const handleEdit = (c: Customer) => {
    // Check permission before editing
    if (!canEdit) return;
    setEditingCustomer(c);
    setShowForm(true);
  };

  const handleSave = (c: Customer) => {
    if (editingCustomer) onUpdate(c);
    else onAdd(c);
    setShowForm(false);
    setEditingCustomer(undefined);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Customer Master</h1>
          <p className="text-slate-500 mt-1">Manage tire manufacturing unit customers and price lists.</p>
        </div>
        {/* Only show "Add New Customer" button if user has edit permission */}
        {!showForm && canEdit && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2 w-fit"
          >
            <span className="text-xl">+</span> Add New Customer
          </button>
        )}
      </header>

      {showForm ? (
        <CustomerForm
          initialData={editingCustomer}
          nextCustomerCode={generateNextCode()}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingCustomer(undefined);
          }}
        />
      ) : (
        <>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="relative">
              <input
                type="text"
                placeholder="Search customers by name, code..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <span className="absolute left-3 top-2.5">🔍</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Customer</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">City</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Price List</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Credit</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No customers found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{c.name}</div>
                          <div className="text-[10px] font-mono text-blue-600 uppercase">{c.code}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{c.billingAddress?.city || '-'}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{c.priceList}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{c.creditDays} Days</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            c.status === CustomerStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {/* Only show action buttons if user has edit permission */}
                          {canEdit && (
                            <>
                              <button
                                onClick={() => handleEdit(c)}
                                className="text-slate-400 hover:text-blue-600 p-1"
                                title="Edit"
                              >
                                ✏️
                              </button>
                              <button
                                onClick={() => { if(confirm('Delete this customer?')) onDelete(c.id) }}
                                className="text-slate-400 hover:text-red-600 p-1"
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

export default CustomerMaster;
