
import React, { useState, useMemo } from 'react';
import { ProductionOrder, ProductionStatus, InventoryItem, Material, User, PermissionAction, PermissionResource } from '../types';
import ProductionOrderForm from '../components/ProductionOrderForm';

interface Props {
  orders: ProductionOrder[];
  inventory: InventoryItem[];
  materials: Material[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onAdd: (order: ProductionOrder) => void;
  onUpdate: (order: ProductionOrder) => void;
}

const ProductionOrdersPage: React.FC<Props> = ({ 
  orders, inventory, materials, currentUser, hasPermission, onAdd, onUpdate 
}) => {
  const [view, setView] = useState<'list' | 'create'>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = orders.filter(o => {
    const matchesSearch = o.productionOrderNumber.toLowerCase().includes(search.toLowerCase()) || 
                         o.batchNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = useMemo(() => {
    const completed = orders.filter(o => o.status === ProductionStatus.COMPLETED);
    const avgYield = completed.length > 0 
      ? completed.reduce((sum, o) => sum + o.yieldPercent, 0) / completed.length 
      : 0;
    const totalOutput = completed.reduce((sum, o) => sum + o.outputQtyProduced, 0);
    return { avgYield: avgYield.toFixed(1), totalOutput, count: orders.length };
  }, [orders]);

  const nextOrderNumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = orders.length + 1;
    return `PRD/${year}/${count.toString().padStart(4, '0')}`;
  }, [orders]);

  const getStatusStyle = (status: ProductionStatus) => {
    switch (status) {
      case ProductionStatus.IN_PROGRESS: return 'bg-amber-50 text-amber-700 border-amber-200';
      case ProductionStatus.COMPLETED: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case ProductionStatus.CANCELLED: return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Production Management</h1>
          <p className="text-slate-500 font-medium">Track conversion cycles from Scrap Tyres to Mesh Products.</p>
        </div>
        {view === 'list' && hasPermission(PermissionResource.PRODUCTION_ORDER, PermissionAction.CREATE) && (
          <button
            onClick={() => setView('create')}
            className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center gap-2 font-bold transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="text-xl">+</span> Start New Batch
          </button>
        )}
      </header>

      {view === 'create' ? (
        <ProductionOrderForm
          inventory={inventory}
          allMaterials={materials}
          nextOrderNumber={nextOrderNumber}
          onSave={(order) => { onAdd(order); setView('list'); }}
          onCancel={() => setView('list')}
        />
      ) : (
        <>
          {/* Analytics Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <div className="bg-indigo-900 text-white p-6 rounded-3xl border border-indigo-800 shadow-xl">
                <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Avg. Production Yield</p>
                <p className="text-3xl font-black mt-1">{stats.avgYield}%</p>
                <div className="h-1 w-full bg-indigo-950 rounded-full mt-3">
                   <div className="h-full bg-emerald-400" style={{ width: `${stats.avgYield}%` }}></div>
                </div>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total FG Produced</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{stats.totalOutput.toLocaleString()}</p>
                <p className="text-[9px] font-bold text-emerald-600 uppercase mt-1">Units available in FG inventory</p>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Cycles</p>
                <p className="text-2xl font-black text-amber-500 mt-1">{orders.filter(o => o.status === ProductionStatus.IN_PROGRESS).length}</p>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Conversion Efficiency</p>
                <div className="flex items-end gap-1 mt-1">
                   <span className="text-2xl font-black text-slate-900">Optimal</span>
                   <span className="text-[10px] font-bold text-slate-400 mb-1">Status</span>
                </div>
             </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end animate-in fade-in duration-500">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Order Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Order#, Batch#, Product..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                />
                <span className="absolute left-4 top-3.5 opacity-40">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Cycle Status</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">All Stages</option>
                {Object.values(ProductionStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cycle Details</th>
                    <th className="px-6 py-5 text-[10px] font-black text-rose-500 uppercase tracking-widest text-center">Input RM</th>
                    <th className="px-6 py-5 text-[10px] font-black text-emerald-500 uppercase tracking-widest text-center">Output FG</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Efficiency (Yield)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-20 text-center opacity-30">
                       <div className="flex flex-col items-center gap-2">
                          <span className="text-4xl">🏗️</span>
                          <p className="font-bold uppercase tracking-widest text-xs">No production records</p>
                       </div>
                    </td></tr>
                  ) : (
                    filtered.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50 transition-all group">
                        <td className="px-6 py-5">
                          <div className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{order.productionOrderNumber}</div>
                          <div className="text-[10px] text-slate-400 font-bold mt-0.5">Batch: {order.batchNumber} • {order.productionDate}</div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <div className="text-xs font-black text-rose-600">{order.inputQty} <span className="font-normal text-slate-400">{order.inputUom}</span></div>
                          <div className="text-[9px] font-bold text-slate-400 uppercase truncate max-w-[120px] mx-auto">{order.inputMaterialName}</div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <div className="text-xs font-black text-emerald-600">{order.outputQtyProduced} <span className="font-normal text-slate-400">{order.outputUom}</span></div>
                          <div className="text-[9px] font-bold text-slate-400 uppercase truncate max-w-[120px] mx-auto">{order.outputMaterialName}</div>
                        </td>
                        <td className="px-6 py-5 text-center">
                           <div className="text-sm font-black text-slate-800">{order.yieldPercent}%</div>
                           <div className="text-[9px] text-slate-400 font-bold uppercase">Waste: {order.wastageQty}</div>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                           <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {order.status === ProductionStatus.IN_PROGRESS && (
                                <button 
                                  onClick={() => { if(confirm('Mark this batch as completed? Inventory will be updated.')) onUpdate({...order, status: ProductionStatus.COMPLETED}); }}
                                  className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-200"
                                >
                                  COMPLETE
                                </button>
                              )}
                              <button 
                                className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all text-slate-400 hover:text-indigo-600"
                                title="Print Production Sheet"
                              >
                                🖨️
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

export default ProductionOrdersPage;
