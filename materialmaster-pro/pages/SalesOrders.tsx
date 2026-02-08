
import React, { useState, useMemo } from 'react';
import { SalesOrder, SOStatus, Customer, InventoryItem, User, PermissionAction, PermissionResource } from '../types';
import SalesOrderForm from '../components/SalesOrderForm';

interface Props {
  orders: SalesOrder[];
  customers: Customer[];
  inventory: InventoryItem[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (so: SalesOrder) => void;
  onUpdate: (so: SalesOrder) => void;
  onDelete: (id: string) => void;
}

const SalesOrders: React.FC<Props> = ({ 
  orders, customers, inventory, currentUser, hasPermission, onAdd, onUpdate, onDelete 
}) => {
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [activeSO, setActiveSO] = useState<SalesOrder | undefined>();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = orders.filter(so => {
    const matchesSearch = so.soNumber.toLowerCase().includes(search.toLowerCase()) || 
                         so.customerName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || so.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const nextSONumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = orders.length + 1;
    return `SO/${year}/${count.toString().padStart(4, '0')}`;
  }, [orders]);

  const getStatusStyle = (status: SOStatus) => {
    switch (status) {
      case SOStatus.DRAFT: return 'bg-slate-50 text-slate-600 border-slate-200';
      case SOStatus.SUBMITTED: return 'bg-blue-50 text-blue-700 border-blue-200';
      case SOStatus.PARTIALLY_DISPATCHED: return 'bg-amber-50 text-amber-700 border-amber-200';
      case SOStatus.FULLY_DISPATCHED: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case SOStatus.CANCELLED: return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Sales Management</h1>
          <p className="text-slate-500 font-medium">Customer orders and outbound scheduling.</p>
        </div>
        {view === 'list' && hasPermission(PermissionResource.SALES_ORDER, PermissionAction.CREATE) && (
          <button
            onClick={() => { setView('create'); setActiveSO(undefined); }}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center gap-2 font-bold"
          >
            <span className="text-xl">+</span> Create Sales Order
          </button>
        )}
      </header>

      {view === 'create' || view === 'edit' ? (
        <SalesOrderForm
          initialData={activeSO}
          customers={customers}
          inventory={inventory}
          nextSONumber={activeSO?.soNumber || nextSONumber}
          onSave={(so) => {
            if (activeSO) onUpdate(so);
            else onAdd(so);
            setView('list');
          }}
          onCancel={() => setView('list')}
        />
      ) : (
        <>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Search Orders</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Order#, Customer Name..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                />
                <span className="absolute left-4 top-3.5 opacity-40">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Status Filter</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none font-bold text-slate-600 focus:ring-2 focus:ring-blue-500"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                {Object.values(SOStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Info</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Value (₹)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Fulfillment</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-20 text-center opacity-30">No orders found.</td></tr>
                  ) : (
                    filtered.map((so) => {
                      const totalQty = so.lineItems.reduce((s, i) => s + i.quantity, 0);
                      const totalDisp = so.lineItems.reduce((s, i) => s + i.dispatchedQuantity, 0);
                      const progress = totalQty > 0 ? Math.round((totalDisp / totalQty) * 100) : 0;
                      return (
                        <tr key={so.id} className="hover:bg-slate-50 transition-all group">
                          <td className="px-6 py-5">
                            <div className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{so.soNumber}</div>
                            <div className="text-[10px] text-slate-400 font-bold mt-0.5">{so.soDate}</div>
                          </td>
                          <td className="px-6 py-5">
                            <div className="text-sm font-bold text-slate-700">{so.customerName}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Delivery: {so.deliveryDate}</div>
                          </td>
                          <td className="px-6 py-5 text-right">
                             <div className="text-sm font-black text-slate-800">₹{so.totalValue.toLocaleString()}</div>
                          </td>
                          <td className="px-6 py-5">
                             <div className="flex flex-col items-center gap-1">
                                <span className="text-[10px] font-black text-slate-900">{progress}%</span>
                                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                   <div className={`h-full bg-emerald-500`} style={{ width: `${progress}%` }}></div>
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(so.status)} shadow-sm`}>
                              {so.status}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-right">
                             <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setActiveSO(so); setView('edit'); }} className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 text-slate-400 hover:text-blue-600">✏️</button>
                                <button onClick={() => { if(confirm('Delete Order?')) onDelete(so.id); }} className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 text-slate-400 hover:text-rose-600">🗑️</button>
                             </div>
                          </td>
                        </tr>
                      );
                    })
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

export default SalesOrders;
