
import React, { useState, useMemo } from 'react';
import { DispatchNote, DispatchStatus, SalesOrder, InventoryItem, User, PermissionAction, PermissionResource, Customer } from '../types';
import DispatchNoteForm from '../components/DispatchNoteForm';
import DispatchPrint from '../components/DispatchPrint';

interface Props {
  dispatches: DispatchNote[];
  salesOrders: SalesOrder[];
  inventory: InventoryItem[];
  customers: Customer[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (dn: DispatchNote) => void;
  onDelete: (id: string) => void;
}

const DispatchNotePage: React.FC<Props> = ({ 
  dispatches, salesOrders, inventory, customers, currentUser, hasPermission, onAdd, onDelete 
}) => {
  const [view, setView] = useState<'list' | 'create' | 'print'>('list');
  const [activeDN, setActiveDN] = useState<DispatchNote | undefined>();
  const [search, setSearch] = useState('');

  const filtered = dispatches.filter(dn => 
    dn.dispatchNumber.toLowerCase().includes(search.toLowerCase()) || 
    dn.customerName.toLowerCase().includes(search.toLowerCase()) ||
    dn.materialName.toLowerCase().includes(search.toLowerCase())
  );

  const nextDNNumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = dispatches.length + 1;
    return `DN/${year}/${count.toString().padStart(4, '0')}`;
  }, [dispatches]);

  if (view === 'print' && activeDN) {
    const customer = customers.find(c => c.id === activeDN.customerId);
    return (
      <div className="relative animate-in fade-in duration-500">
        <div className="fixed top-6 right-6 flex gap-3 print:hidden z-50">
          <button 
            onClick={() => window.print()}
            className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-indigo-700 transition-all"
          >
            Print Challan
          </button>
          <button 
            onClick={() => setView('list')}
            className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-slate-900 transition-all"
          >
            Back
          </button>
        </div>
        <DispatchPrint dispatch={activeDN} customerAddress={customer?.shippingAddress} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Material Dispatch</h1>
          <p className="text-slate-500 font-medium">Record outgoing shipments and update FG stock levels.</p>
        </div>
        {view === 'list' && hasPermission(PermissionResource.DISPATCH, PermissionAction.CREATE) && (
          <button
            onClick={() => setView('create')}
            className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center gap-2 font-bold"
          >
            <span className="text-xl">📤</span> Create Dispatch Note
          </button>
        )}
      </header>

      {view === 'create' ? (
        <DispatchNoteForm
          nextDNNumber={nextDNNumber}
          salesOrders={salesOrders}
          inventory={inventory}
          onSave={(dn) => { onAdd(dn); setView('list'); }}
          onCancel={() => setView('list')}
        />
      ) : (
        <>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Search Dispatch Register</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="DN#, Customer, Product, Vehicle..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                />
                <span className="absolute left-4 top-3.5 opacity-40">🔍</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dispatch Info</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer / SO</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Material / Qty</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Invoice / Vehicle</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-20 text-center opacity-30">No dispatch records found.</td></tr>
                  ) : (
                    filtered.map((dn) => (
                      <tr key={dn.id} className="hover:bg-slate-50 transition-all group">
                        <td className="px-6 py-5">
                          <div className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{dn.dispatchNumber}</div>
                          <div className="text-[10px] text-slate-400 font-bold mt-0.5">{dn.dispatchDate}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-bold text-slate-700">{dn.customerName}</div>
                          <div className="text-[10px] text-indigo-500 font-black uppercase tracking-tight">SO: {dn.soNumber}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-bold text-slate-700">{dn.materialName}</div>
                          <div className="text-[10px] text-indigo-600 font-black uppercase">QTY: {dn.dispatchQuantity} {dn.uom}</div>
                        </td>
                        <td className="px-6 py-5">
                           <div className="text-[10px] font-black text-slate-700 uppercase">INV: {dn.invoiceNumber}</div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase mt-1">{dn.vehicleNumber}</div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm`}>
                            {dn.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                           <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => { setActiveDN(dn); setView('print'); }}
                                className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-indigo-600"
                                title="Print Challan"
                              >
                                🖨️
                              </button>
                              <button 
                                onClick={() => { if(confirm('Delete record? Stock will not be automatically reversed in this demo.')) onDelete(dn.id); }}
                                className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-rose-600"
                                title="Delete"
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

export default DispatchNotePage;
