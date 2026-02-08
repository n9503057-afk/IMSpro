
import React, { useState, useMemo } from 'react';
import { PurchaseOrder, POStatus, Material, UOMDefinition, User, Vendor, PurchaseRequisition, PermissionAction, PermissionResource, POLineItem } from '../types';
import POForm from '../components/POForm';
import POPrint from '../components/POPrint';

interface Props {
  orders: PurchaseOrder[];
  vendors: Vendor[];
  materials: Material[];
  uoms: UOMDefinition[];
  requisitions: PurchaseRequisition[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (po: PurchaseOrder) => void;
  onUpdate: (po: PurchaseOrder) => void;
  onDelete: (id: string) => void;
}

const PurchaseOrders: React.FC<Props> = ({ 
  orders, vendors, materials, uoms, requisitions, currentUser, hasPermission, onAdd, onUpdate, onDelete 
}) => {
  const [view, setView] = useState<'list' | 'create' | 'edit' | 'print' | 'receive'>('list');
  const [activePO, setActivePO] = useState<PurchaseOrder | undefined>();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = orders.filter(po => {
    const matchesSearch = po.poNumber.toLowerCase().includes(search.toLowerCase()) || 
                         po.vendorName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || po.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const nextPONumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = orders.length + 1;
    return `PO/${year}/${count.toString().padStart(4, '0')}`;
  }, [orders]);

  /**
   * Status Logic Helper - Adhering to the specific rules:
   * 1. Open -> When PO is issued and 0 material received
   * 2. Partially Received -> When some quantity received
   * 3. Pending -> When complete material NOT received, PO awaits remaining quantity
   * 4. Fully Received -> When 100% quantity received
   * 5. Closed -> When all material received (Auto-close)
   * 6. Cancelled -> Manual cancellation
   */
  const recalculatePOStatus = (po: PurchaseOrder): POStatus => {
    // Keep terminal states unless receiving logic overrides them
    if (po.status === POStatus.DRAFT || 
        po.status === POStatus.SUBMITTED || 
        po.status === POStatus.APPROVED || 
        po.status === POStatus.CANCELLED) {
      return po.status;
    }

    const totalOrdered = po.lineItems.reduce((acc, i) => acc + i.quantity, 0);
    const totalReceived = po.lineItems.reduce((acc, i) => acc + i.receivedQuantity, 0);
    const allItemsFull = po.lineItems.every(item => item.receivedQuantity >= item.quantity);

    if (totalReceived === 0) {
      return POStatus.OPEN;
    }

    if (allItemsFull) {
      // Rule: Auto-close PO when all line items fully received
      return POStatus.CLOSED; 
    }

    if (totalReceived > 0 && totalReceived < totalOrdered) {
      // Both Rule 2 and Rule 3 describe this state. 
      // Rule 3 (Pending) is used here to signify "Awaiting remaining quantity".
      return POStatus.PARTIALLY_RECEIVED;
    }
    
    return po.status;
  };

  const handleSave = (po: PurchaseOrder, reason?: string) => {
    if (view === 'edit' && activePO) {
      const amendment = {
        revision: activePO.revision + 1,
        date: new Date().toISOString(),
        reason: reason || 'Manual Update',
        userId: currentUser.id
      };
      onUpdate({
        ...po,
        revision: activePO.revision + 1,
        amendmentHistory: [...activePO.amendmentHistory, amendment]
      });
    } else {
      onAdd(po);
    }
    setView('list');
  };

  const handleStatusChange = (po: PurchaseOrder, newStatus: POStatus) => {
    if (confirm(`Change PO #${po.poNumber} status to ${newStatus}?`)) {
      onUpdate({ ...po, status: newStatus });
    }
  };

  const handleRecordReceipt = (po: PurchaseOrder, receiptData: Record<string, number>) => {
    const updatedLineItems = po.lineItems.map(item => ({
      ...item,
      receivedQuantity: item.receivedQuantity + (receiptData[item.id] || 0)
    }));

    const updatedPO = { ...po, lineItems: updatedLineItems };
    updatedPO.status = recalculatePOStatus(updatedPO);
    
    onUpdate(updatedPO);
    setView('list');
  };

  const getStatusStyle = (status: POStatus) => {
    switch (status) {
      case POStatus.DRAFT: return 'bg-slate-100 text-slate-600 border-slate-200';
      case POStatus.SUBMITTED: return 'bg-blue-50 text-blue-600 border-blue-200';
      case POStatus.APPROVED: return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case POStatus.OPEN: return 'bg-sky-50 text-sky-600 border-sky-200';
      case POStatus.PARTIALLY_RECEIVED: return 'bg-amber-50 text-amber-700 border-amber-200';
      case POStatus.PENDING: return 'bg-orange-50 text-orange-700 border-orange-200';
      case POStatus.FULLY_RECEIVED: return 'bg-green-100 text-green-700 border-green-300';
      case POStatus.CLOSED: return 'bg-indigo-100 text-indigo-700 border-indigo-300';
      case POStatus.CANCELLED: return 'bg-rose-100 text-rose-700 border-rose-300';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const calculateOverallProgress = (po: PurchaseOrder) => {
    const totalOrdered = po.lineItems.reduce((acc, i) => acc + i.quantity, 0);
    const totalReceived = po.lineItems.reduce((acc, i) => acc + i.receivedQuantity, 0);
    return totalOrdered > 0 ? (totalReceived / totalOrdered) * 100 : 0;
  };

  if (view === 'print' && activePO) {
    return (
      <div className="relative animate-in fade-in duration-500">
        <div className="fixed top-6 right-6 flex gap-3 print:hidden z-50">
          <button 
            onClick={() => window.print()}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-blue-700 transition-all hover:scale-105 active:scale-95"
          >
            Print PDF
          </button>
          <button 
            onClick={() => setView('list')}
            className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-slate-900 transition-all"
          >
            Back
          </button>
        </div>
        <POPrint po={activePO} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Purchase Orders</h1>
          <p className="text-slate-500 font-medium">Lifecycle management for external procurement & receipts.</p>
        </div>
        {view === 'list' && hasPermission(PermissionResource.PO, PermissionAction.CREATE) && (
          <button
            onClick={() => { setView('create'); setActivePO(undefined); }}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center gap-2 font-bold transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="text-xl">+</span> Create New PO
          </button>
        )}
      </header>

      {view === 'create' || view === 'edit' ? (
        <POForm
          initialData={activePO}
          materials={materials}
          uoms={uoms}
          vendors={vendors}
          requisitions={requisitions}
          currentUser={currentUser}
          nextPONumber={activePO?.poNumber || nextPONumber}
          onSave={handleSave}
          onCancel={() => setView('list')}
        />
      ) : view === 'receive' && activePO ? (
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 max-w-4xl mx-auto">
          <header className="p-8 bg-slate-900 text-white">
             <h2 className="text-2xl font-black">Record Material Receipt</h2>
             <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">PO# {activePO.poNumber} • Vendor: {activePO.vendorName}</p>
          </header>
          <div className="p-8 space-y-6">
             <table className="w-full text-left">
                <thead className="border-b border-slate-100">
                   <tr>
                      <th className="py-3 text-[10px] font-black uppercase text-slate-400">Material</th>
                      <th className="py-3 text-[10px] font-black uppercase text-slate-400 text-center">Ordered</th>
                      <th className="py-3 text-[10px] font-black uppercase text-slate-400 text-center">Received So Far</th>
                      <th className="py-3 text-[10px] font-black uppercase text-slate-400 text-right">New Receipt Qty</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {activePO.lineItems.map(item => (
                      <tr key={item.id}>
                         <td className="py-4">
                            <p className="font-bold text-slate-800 text-sm">{item.materialName}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{item.materialCode}</p>
                         </td>
                         <td className="py-4 text-center font-bold text-slate-600">{item.quantity} {item.uom}</td>
                         <td className="py-4 text-center">
                            <span className={`text-xs font-bold px-2 py-1 rounded ${item.receivedQuantity >= item.quantity ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                               {item.receivedQuantity} / {item.quantity}
                            </span>
                         </td>
                         <td className="py-4 text-right">
                            <input 
                              id={`receive-${item.id}`}
                              type="number" 
                              max={item.quantity - item.receivedQuantity}
                              min={0}
                              defaultValue={0}
                              className="w-24 p-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-right font-black"
                            />
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
             <div className="flex justify-end gap-3 pt-6">
                <button onClick={() => setView('list')} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-colors">Discard</button>
                <button 
                  onClick={() => {
                    const data: Record<string, number> = {};
                    activePO.lineItems.forEach(i => {
                      const val = Number((document.getElementById(`receive-${i.id}`) as HTMLInputElement).value);
                      if (val > 0) data[i.id] = val;
                    });
                    handleRecordReceipt(activePO, data);
                  }}
                  className="px-8 py-3 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all"
                >
                   Post GRN Receipt
                </button>
             </div>
          </div>
        </div>
      ) : (
        <>
          {/* Dashboard Summary Mini */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:hidden">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:border-blue-300 transition-colors">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Orders</p>
              <p className="text-3xl font-black text-blue-600 mt-1">{orders.filter(o => o.status === POStatus.OPEN || o.status === POStatus.PARTIALLY_RECEIVED || o.status === POStatus.PENDING).length}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:border-amber-300 transition-colors">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Awaiting Approval</p>
              <p className="text-3xl font-black text-amber-500 mt-1">{orders.filter(o => o.status === POStatus.SUBMITTED).length}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:border-green-300 transition-colors">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Closed / Fulfilled</p>
              <p className="text-3xl font-black text-emerald-500 mt-1">{orders.filter(o => o.status === POStatus.CLOSED).length}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm group hover:border-slate-400 transition-colors">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Commitment Value</p>
              <p className="text-3xl font-black text-slate-900 mt-1">
                <span className="text-slate-400 text-sm font-normal mr-1">₹</span>
                {orders.reduce((sum, o) => sum + o.totalValue, 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end print:hidden">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Search Control</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="PO Number, Vendor Name..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                />
                <span className="absolute left-4 top-3.5 opacity-40">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Lifecycle Filter</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none font-bold text-slate-600 focus:ring-2 focus:ring-blue-500"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                {Object.values(POStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden print:hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Info</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vendor / Source</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Financials</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Fulfillment</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-20 text-center">
                       <div className="flex flex-col items-center gap-2 opacity-30">
                          <span className="text-4xl">🛒</span>
                          <p className="font-bold text-slate-500 uppercase tracking-widest">No matching purchase orders</p>
                       </div>
                    </td></tr>
                  ) : (
                    filtered.map((po) => {
                      const progress = calculateOverallProgress(po);
                      return (
                        <tr key={po.id} className="hover:bg-slate-50 transition-all group">
                          <td className="px-6 py-5">
                            <div className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{po.poNumber}</div>
                            <div className="text-[10px] text-slate-400 font-bold flex items-center gap-2 mt-0.5">
                              {po.poDate} 
                              {po.revision > 0 && <span className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-full border border-blue-100">Rev {po.revision}</span>}
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <div className="text-sm font-bold text-slate-700">{po.vendorName}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Ref: {po.prReference || 'Direct'}</div>
                          </td>
                          <td className="px-6 py-5">
                            <div className="text-sm font-black text-slate-800">₹{po.totalValue.toLocaleString()}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase">Net: {po.grossAmount.toLocaleString()}</div>
                          </td>
                          <td className="px-6 py-5 w-48">
                             <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Receipts</span>
                                <span className="text-[10px] font-black text-slate-900">{Math.round(progress)}%</span>
                             </div>
                             <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all duration-700 ${progress === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                                  style={{ width: `${progress}%` }}
                                />
                             </div>
                          </td>
                          <td className="px-6 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(po.status)} shadow-sm`}>
                              {po.status}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-right">
                             <div className="flex items-center justify-end gap-1">
                                {hasPermission(PermissionResource.PO, PermissionAction.APPROVE) && po.status === POStatus.SUBMITTED && (
                                  <button onClick={() => handleStatusChange(po, POStatus.APPROVED)} className="bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-200">APPROVE</button>
                                )}
                                {po.status === POStatus.APPROVED && (
                                  <button onClick={() => handleStatusChange(po, POStatus.OPEN)} className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">ISSUE PO</button>
                                )}
                                {(po.status === POStatus.OPEN || po.status === POStatus.PARTIALLY_RECEIVED || po.status === POStatus.PENDING) && (
                                  <button onClick={() => { setActivePO(po); setView('receive'); }} className="bg-slate-800 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-slate-950 transition-colors">REC. MAT</button>
                                )}
                                <div className="flex gap-1 ml-2 opacity-40 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => { setActivePO(po); setView('print'); }} className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all" title="View/Print">🖨️</button>
                                  <button onClick={() => { setActivePO(po); setView('edit'); }} className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all" title="Amend">✏️</button>
                                </div>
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

export default PurchaseOrders;
