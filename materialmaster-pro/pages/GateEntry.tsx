
import React, { useState, useMemo } from 'react';
import { GateEntry, GateEntryStatus, PurchaseOrder, POStatus, User, PermissionAction, PermissionResource } from '../types';
import GateEntryForm from '../components/GateEntryForm';

interface Props {
  gateEntries: GateEntry[];
  orders: PurchaseOrder[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (ge: GateEntry) => void;
  onUpdate: (ge: GateEntry) => void;
  onDelete: (id: string) => void;
}

const GateEntryPage: React.FC<Props> = ({ 
  gateEntries, orders, currentUser, hasPermission, onAdd, onUpdate, onDelete 
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingGE, setEditingGE] = useState<GateEntry | undefined>();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = gateEntries.filter(ge => {
    const matchesSearch = ge.gateEntryNumber.toLowerCase().includes(search.toLowerCase()) || 
                         ge.vendorName.toLowerCase().includes(search.toLowerCase()) ||
                         ge.vehicleNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ge.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const nextGENumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = gateEntries.length + 1;
    return `GE/${year}/${count.toString().padStart(4, '0')}`;
  }, [gateEntries]);

  const activeOrders = useMemo(() => {
    return orders.filter(o => 
      o.status === POStatus.OPEN || 
      o.status === POStatus.PARTIALLY_RECEIVED || 
      o.status === POStatus.PENDING
    );
  }, [orders]);

  const getStatusStyle = (status: GateEntryStatus) => {
    switch (status) {
      case GateEntryStatus.PENDING_QC: return 'bg-amber-50 text-amber-700 border-amber-200';
      case GateEntryStatus.QC_DONE: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case GateEntryStatus.REJECTED: return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Gate Register</h1>
          <p className="text-slate-500 font-medium">Record and track inbound material vehicle entries.</p>
        </div>
        {!showForm && hasPermission(PermissionResource.GATE_ENTRY, PermissionAction.CREATE) && (
          <button
            onClick={() => { setShowForm(true); setEditingGE(undefined); }}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center gap-2 font-bold transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="text-xl">+</span> New Entry
          </button>
        )}
      </header>

      {showForm ? (
        <GateEntryForm
          initialData={editingGE}
          activeOrders={activeOrders}
          currentUser={currentUser}
          nextGENumber={editingGE?.gateEntryNumber || nextGENumber}
          onSave={(ge) => {
            if (editingGE) onUpdate(ge);
            else onAdd(ge);
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end animate-in fade-in duration-500">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Search Control</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="GE#, Vendor, Vehicle..."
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
                <option value="all">All Entries</option>
                {Object.values(GateEntryStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Entry Info</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">PO / Vendor</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle / Driver</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doc / Weight</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-20 text-center opacity-30">
                       <div className="flex flex-col items-center gap-2">
                          <span className="text-4xl">🚧</span>
                          <p className="font-bold uppercase tracking-widest text-xs">No gate entries recorded</p>
                       </div>
                    </td></tr>
                  ) : (
                    filtered.map((ge) => (
                      <tr key={ge.id} className="hover:bg-slate-50 transition-all group">
                        <td className="px-6 py-5">
                          <div className="font-black text-slate-900">{ge.gateEntryNumber}</div>
                          <div className="text-[10px] text-slate-400 font-bold mt-0.5">{ge.entryDate} • {ge.entryTime}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-bold text-slate-700">{ge.vendorName}</div>
                          <div className="text-[10px] text-blue-500 font-black uppercase tracking-tight">PO: {ge.poNumber}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-black text-slate-800">{ge.vehicleNumber}</div>
                          <div className="text-[10px] text-slate-400 font-bold">{ge.driverName} • {ge.driverPhone}</div>
                        </td>
                        <td className="px-6 py-5">
                           <div className="text-[10px] font-bold text-slate-700 uppercase">INV: {ge.challanNumber}</div>
                           <div className="text-[10px] font-black text-emerald-600 mt-1">NET: {ge.netWeight.toLocaleString()} KG</div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(ge.status)}`}>
                            {ge.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                           <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => { setEditingGE(ge); setShowForm(true); }}
                                className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-blue-600"
                                title="Edit Entry"
                              >
                                ✏️
                              </button>
                              <button 
                                onClick={() => { if(confirm('Delete entry?')) onDelete(ge.id); }}
                                className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-rose-600"
                                title="Delete Entry"
                              >
                                🗑️
                              </button>
                           </div>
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

export default GateEntryPage;
