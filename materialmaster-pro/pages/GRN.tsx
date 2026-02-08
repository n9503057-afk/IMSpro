
import React, { useState, useMemo } from 'react';
import { GRN, GRNStatus, QCInspection, PurchaseOrder, GateEntry, User, PermissionAction, PermissionResource, QCStatus, ReceiptType } from '../types';
import GRNForm from '../components/GRNForm';
import GRNPrint from '../components/GRNPrint';

interface Props {
  grns: GRN[];
  inspections: QCInspection[];
  orders: PurchaseOrder[];
  gateEntries: GateEntry[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (grn: GRN, post: boolean) => void;
  onUpdate: (grn: GRN, post: boolean) => void;
  onDelete: (id: string) => void;
}

const GRNPage: React.FC<Props> = ({ 
  grns, inspections, orders, gateEntries, currentUser, hasPermission, onAdd, onUpdate, onDelete 
}) => {
  const [view, setView] = useState<'list' | 'create' | 'edit' | 'print'>('list');
  const [activeGRN, setActiveGRN] = useState<GRN | undefined>();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = grns.filter(grn => {
    const matchesSearch = grn.grnNumber.toLowerCase().includes(search.toLowerCase()) || 
                         grn.materialName.toLowerCase().includes(search.toLowerCase()) ||
                         grn.vendorName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || grn.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const nextGRNNumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = grns.length + 1;
    return `GRN/${year}/${count.toString().padStart(4, '0')}`;
  }, [grns]);

  const approvedInspections = useMemo(() => {
    // Only inspections that haven't been GRN'd yet (for simplify demo, just checking QC Approved)
    const existingQCIds = new Set(grns.map(g => g.qcId));
    return inspections.filter(i => (i.status === QCStatus.APPROVED || i.status === QCStatus.PARTIAL_APPROVAL) && !existingQCIds.has(i.id));
  }, [inspections, grns]);

  const handleSave = (grn: GRN, post: boolean) => {
    if (activeGRN) onUpdate(grn, post);
    else onAdd(grn, post);
    setView('list');
  };

  const getStatusStyle = (status: GRNStatus) => {
    switch (status) {
      case GRNStatus.POSTED: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case GRNStatus.SAVED: return 'bg-slate-50 text-slate-600 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  if (view === 'print' && activeGRN) {
    return (
      <div className="relative animate-in fade-in duration-500">
        <div className="fixed top-6 right-6 flex gap-3 print:hidden z-50">
          <button 
            onClick={() => window.print()}
            className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-emerald-700 transition-all"
          >
            Print GRN
          </button>
          <button 
            onClick={() => setView('list')}
            className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-slate-900 transition-all"
          >
            Back
          </button>
        </div>
        <GRNPrint grn={activeGRN} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Goods Receipt Note</h1>
          <p className="text-slate-500 font-medium">Material inventory posting and valuation.</p>
        </div>
        {view === 'list' && hasPermission(PermissionResource.GRN, PermissionAction.CREATE) && (
          <button
            onClick={() => { setView('create'); setActiveGRN(undefined); }}
            className="bg-emerald-600 text-white px-6 py-3 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 flex items-center gap-2 font-bold transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="text-xl">+</span> Generate GRN
          </button>
        )}
      </header>

      {view === 'create' || view === 'edit' ? (
        <GRNForm
          initialData={activeGRN}
          approvedInspections={approvedInspections}
          orders={orders}
          gateEntries={gateEntries}
          currentUser={currentUser}
          nextGRNNumber={activeGRN?.grnNumber || nextGRNNumber}
          onSave={handleSave}
          onCancel={() => setView('list')}
        />
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inventory Value (Posted)</p>
                <p className="text-2xl font-black text-emerald-600 mt-1">₹{grns.filter(g => g.status === GRNStatus.POSTED).reduce((sum, g) => sum + g.amount, 0).toLocaleString()}</p>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Receipts</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{grns.filter(g => g.receiptType === ReceiptType.FULL_RECEIPT).length}</p>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Short / Partial</p>
                <p className="text-2xl font-black text-amber-600 mt-1">{grns.filter(g => g.receiptType !== ReceiptType.FULL_RECEIPT).length}</p>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Awaiting GRN</p>
                <p className="text-2xl font-black text-blue-500 mt-1">{approvedInspections.length}</p>
             </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end animate-in fade-in duration-500">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Filter GRNs</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="GRN#, Material, Vendor..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
                />
                <span className="absolute left-4 top-3.5 opacity-40">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Posting Status</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none font-bold text-slate-600 focus:ring-2 focus:ring-emerald-500"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">All States</option>
                {Object.values(GRNStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">GRN Detail</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Material / Qty</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">References</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Financials</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-20 text-center opacity-30">
                       <div className="flex flex-col items-center gap-2">
                          <span className="text-4xl">📄</span>
                          <p className="font-bold uppercase tracking-widest text-xs">No goods receipt records</p>
                       </div>
                    </td></tr>
                  ) : (
                    filtered.map((grn) => (
                      <tr key={grn.id} className="hover:bg-slate-50 transition-all group">
                        <td className="px-6 py-5">
                          <div className="font-black text-slate-900">{grn.grnNumber}</div>
                          <div className="text-[10px] text-slate-400 font-bold mt-0.5">{grn.grnDate}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-bold text-slate-700">{grn.materialName}</div>
                          <div className="text-[10px] text-emerald-600 font-black uppercase">Accepted: {grn.acceptedQty} {grn.uom}</div>
                        </td>
                        <td className="px-6 py-5">
                           <div className="text-[9px] font-black text-slate-400 uppercase mb-0.5">PO: {grn.poNumber}</div>
                           <div className="text-[9px] font-black text-slate-400 uppercase">QC: {grn.qcNumber}</div>
                        </td>
                        <td className="px-6 py-5">
                           <div className="text-sm font-black text-slate-800">₹{grn.amount.toLocaleString()}</div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase">Type: {grn.receiptType}</div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(grn.status)}`}>
                            {grn.status === GRNStatus.POSTED ? 'POSTED ✅' : 'DRAFT ⏳'}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                           <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => { setActiveGRN(grn); setView('print'); }}
                                className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-emerald-600"
                                title="Print GRN"
                              >
                                🖨️
                              </button>
                              {grn.status !== GRNStatus.POSTED && (
                                <button 
                                  onClick={() => { setActiveGRN(grn); setView('edit'); }}
                                  className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-blue-600"
                                  title="Edit/Post"
                                >
                                  ✏️
                                </button>
                              )}
                              <button 
                                onClick={() => { if(confirm('Delete record?')) onDelete(grn.id); }}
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

export default GRNPage;
