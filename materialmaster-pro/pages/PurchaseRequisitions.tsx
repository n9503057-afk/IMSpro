
import React, { useState, useMemo } from 'react';
import { PurchaseRequisition, PRStatus, Material, UOMDefinition, User, Department, PermissionAction, PermissionResource } from '../types';
import PRForm from '../components/PRForm';

interface Props {
  requisitions: PurchaseRequisition[];
  materials: Material[];
  uoms: UOMDefinition[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (pr: PurchaseRequisition) => void;
  onUpdate: (pr: PurchaseRequisition) => void;
  onDelete: (id: string) => void;
}

const PurchaseRequisitions: React.FC<Props> = ({ 
  requisitions, materials, uoms, currentUser, hasPermission, onAdd, onUpdate, onDelete 
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingPR, setEditingPR] = useState<PurchaseRequisition | undefined>();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');

  const filtered = requisitions.filter(pr => {
    const matchesSearch = pr.prNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || pr.status === statusFilter;
    const matchesDept = deptFilter === 'all' || pr.department === deptFilter;
    return matchesSearch && matchesStatus && matchesDept;
  });

  const nextPRNumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = requisitions.length + 1;
    return `PR/${year}/${count.toString().padStart(4, '0')}`;
  }, [requisitions]);

  const handleEdit = (pr: PurchaseRequisition) => {
    if (pr.status !== PRStatus.DRAFT && pr.status !== PRStatus.REJECTED) {
      alert("Only Draft or Rejected requisitions can be edited.");
      return;
    }
    setEditingPR(pr);
    setShowForm(true);
  };

  const handleApprove = (pr: PurchaseRequisition) => {
    if (confirm(`Approve Requisition ${pr.prNumber}?`)) {
      onUpdate({ ...pr, status: PRStatus.APPROVED, approverId: currentUser.id, approvalDate: new Date().toISOString() });
    }
  };

  const handleReject = (pr: PurchaseRequisition) => {
    const reason = prompt("Enter rejection reason:");
    if (reason !== null) {
      onUpdate({ ...pr, status: PRStatus.REJECTED, approverId: currentUser.id, approvalDate: new Date().toISOString() });
    }
  };

  const getStatusStyle = (status: PRStatus) => {
    switch (status) {
      case PRStatus.DRAFT: return 'bg-slate-100 text-slate-600';
      case PRStatus.SUBMITTED: return 'bg-blue-100 text-blue-700';
      case PRStatus.APPROVED: return 'bg-emerald-100 text-emerald-700';
      case PRStatus.REJECTED: return 'bg-rose-100 text-rose-700';
      case PRStatus.PO_CREATED: return 'bg-purple-100 text-purple-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Purchase Requisitions</h1>
          <p className="text-slate-500 mt-1">Request and approve materials for purchase orders.</p>
        </div>
        {!showForm && hasPermission(PermissionResource.REQUISITION, PermissionAction.CREATE) && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2 w-fit"
          >
            <span className="text-xl">+</span> New Requisition
          </button>
        )}
      </header>

      {showForm ? (
        <PRForm
          initialData={editingPR}
          materials={materials}
          uoms={uoms}
          currentUser={currentUser}
          nextPRNumber={editingPR?.prNumber || nextPRNumber}
          onSave={(pr) => {
            if (editingPR) onUpdate(pr);
            else onAdd(pr);
            setShowForm(false);
            setEditingPR(undefined);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingPR(undefined);
          }}
        />
      ) : (
        <>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[240px]">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Search PR No.</label>
              <input
                type="text"
                placeholder="PR/2024/..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Department</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={deptFilter}
                onChange={e => setDeptFilter(e.target.value)}
              >
                <option value="all">All Depts</option>
                {Object.values(Department).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Status</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                {Object.values(PRStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">PR Details</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Department</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Items</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Est. Value</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No requisitions found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((pr) => (
                      <tr key={pr.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{pr.prNumber}</div>
                          <div className="text-[10px] text-slate-500">{pr.prDate}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-slate-700">{pr.department}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-xs text-slate-600 font-medium">
                            {pr.lineItems.length} Material{pr.lineItems.length !== 1 ? 's' : ''}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-slate-800">
                            {pr.totalEstimatedValue.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusStyle(pr.status)}`}>
                            {pr.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {hasPermission(PermissionResource.REQUISITION, PermissionAction.APPROVE) && pr.status === PRStatus.SUBMITTED && (
                            <>
                              <button 
                                onClick={() => handleApprove(pr)}
                                className="text-emerald-500 hover:text-emerald-700 p-1 font-bold text-xs"
                              >
                                APPROVE
                              </button>
                              <button 
                                onClick={() => handleReject(pr)}
                                className="text-rose-500 hover:text-rose-700 p-1 font-bold text-xs"
                              >
                                REJECT
                              </button>
                            </>
                          )}
                          {(pr.status === PRStatus.DRAFT || pr.status === PRStatus.REJECTED) && (
                            <button
                              onClick={() => handleEdit(pr)}
                              className="text-slate-400 hover:text-blue-600 p-1"
                              title="Edit"
                            >
                              ✏️
                            </button>
                          )}
                          <button
                            onClick={() => { if(confirm('Delete this PR?')) onDelete(pr.id) }}
                            className="text-slate-400 hover:text-rose-600 p-1"
                            title="Delete"
                          >
                            🗑️
                          </button>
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

export default PurchaseRequisitions;
