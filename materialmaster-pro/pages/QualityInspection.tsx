
import React, { useState, useMemo } from 'react';
import { QCInspection, QCStatus, GateEntry, PurchaseOrder, User, PermissionAction, PermissionResource, Material, GateEntryStatus } from '../types';
import QCInspectionForm from '../components/QCInspectionForm';

interface Props {
  inspections: QCInspection[];
  gateEntries: GateEntry[];
  orders: PurchaseOrder[];
  materials: Material[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (qc: QCInspection) => void;
  onUpdate: (qc: QCInspection) => void;
  onDelete: (id: string) => void;
  onGEUpdate: (ge: GateEntry) => void;
}

const QualityInspectionPage: React.FC<Props> = ({ 
  inspections, gateEntries, orders, materials, currentUser, hasPermission, onAdd, onUpdate, onDelete, onGEUpdate
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingQC, setEditingQC] = useState<QCInspection | undefined>();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = inspections.filter(qc => {
    const matchesSearch = qc.qcNumber.toLowerCase().includes(search.toLowerCase()) || 
                         qc.materialName.toLowerCase().includes(search.toLowerCase()) ||
                         qc.gateEntryNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || qc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const nextQCNumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = inspections.length + 1;
    return `QC/${year}/${count.toString().padStart(4, '0')}`;
  }, [inspections]);

  const pendingEntries = useMemo(() => {
    return gateEntries.filter(ge => ge.status === GateEntryStatus.PENDING_QC);
  }, [gateEntries]);

  const handleSave = (qc: QCInspection) => {
    if (editingQC) {
      onUpdate(qc);
    } else {
      onAdd(qc);
      // Automatically update the Gate Entry status to QC DONE (or REJECTED based on verdict)
      const ge = gateEntries.find(e => e.id === qc.gateEntryId);
      if (ge) {
        onGEUpdate({ 
          ...ge, 
          status: qc.status === QCStatus.REJECTED ? GateEntryStatus.REJECTED : GateEntryStatus.QC_DONE 
        });
      }
    }
    setShowForm(false);
    setEditingQC(undefined);
  };

  const getStatusStyle = (status: QCStatus) => {
    switch (status) {
      case QCStatus.APPROVED: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case QCStatus.REJECTED: return 'bg-rose-50 text-rose-700 border-rose-200';
      case QCStatus.HOLD: return 'bg-amber-50 text-amber-700 border-amber-200';
      case QCStatus.PARTIAL_APPROVAL: return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Quality Inspection</h1>
          <p className="text-slate-500 font-medium">Verify material quality and compliance against specifications.</p>
        </div>
        {!showForm && hasPermission(PermissionResource.INSPECTION, PermissionAction.CREATE) && (
          <button
            onClick={() => { setShowForm(true); setEditingQC(undefined); }}
            className="bg-purple-600 text-white px-6 py-3 rounded-2xl hover:bg-purple-700 transition-all shadow-xl shadow-purple-200 flex items-center gap-2 font-bold transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="text-xl">+</span> Record Inspection
          </button>
        )}
      </header>

      {showForm ? (
        <QCInspectionForm
          initialData={editingQC}
          pendingEntries={pendingEntries}
          orders={orders}
          materials={materials}
          currentUser={currentUser}
          nextQCNumber={editingQC?.qcNumber || nextQCNumber}
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <>
          {/* Summary Dashboard Mini */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending QC</p>
              <p className="text-3xl font-black text-amber-500 mt-1">{pendingEntries.length}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pass Rate</p>
              <p className="text-3xl font-black text-emerald-500 mt-1">
                {inspections.length > 0 ? Math.round((inspections.filter(i => i.status === QCStatus.APPROVED).length / inspections.length) * 100) : 0}%
              </p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rejected (MTD)</p>
              <p className="text-3xl font-black text-rose-500 mt-1">{inspections.filter(i => i.status === QCStatus.REJECTED).length}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Inspected</p>
              <p className="text-3xl font-black text-slate-900 mt-1">{inspections.length}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end animate-in fade-in duration-500">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Filter Database</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="QC#, Material, GE#..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all font-medium"
                />
                <span className="absolute left-4 top-3.5 opacity-40">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Verdict</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none font-bold text-slate-600 focus:ring-2 focus:ring-purple-500"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">All Verdicts</option>
                {Object.values(QCStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">QC Info</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Material / PO</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Inbound Ref</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Verdict / Qty</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-20 text-center opacity-30">
                       <div className="flex flex-col items-center gap-2">
                          <span className="text-4xl">🔬</span>
                          <p className="font-bold uppercase tracking-widest text-xs">No inspection reports found</p>
                       </div>
                    </td></tr>
                  ) : (
                    filtered.map((qc) => (
                      <tr key={qc.id} className="hover:bg-slate-50 transition-all group">
                        <td className="px-6 py-5">
                          <div className="font-black text-slate-900">{qc.qcNumber}</div>
                          <div className="text-[10px] text-slate-400 font-bold mt-0.5">{qc.inspectionDate}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-bold text-slate-700">{qc.materialName}</div>
                          <div className="text-[10px] text-blue-500 font-black uppercase tracking-tight">PO: {qc.poNumber}</div>
                        </td>
                        <td className="px-6 py-5">
                           <div className="text-[10px] font-black text-slate-400 uppercase">Gate Entry</div>
                           <div className="text-xs font-bold text-slate-700">{qc.gateEntryNumber}</div>
                        </td>
                        <td className="px-6 py-5">
                           <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">OK: {qc.quantityAccepted}</span>
                              <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">REJ: {qc.quantityRejected}</span>
                           </div>
                           <p className="text-[9px] text-slate-400 font-bold uppercase">Inspected: {qc.quantityInspected}</p>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(qc.status)}`}>
                            {qc.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                           <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => { setEditingQC(qc); setShowForm(true); }}
                                className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-purple-600"
                                title="View/Edit"
                              >
                                ✏️
                              </button>
                              <button 
                                onClick={() => { if(confirm('Delete inspection report?')) onDelete(qc.id); }}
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

export default QualityInspectionPage;
