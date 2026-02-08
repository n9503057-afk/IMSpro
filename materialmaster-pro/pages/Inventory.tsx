
import React, { useState, useMemo } from 'react';
import { InventoryItem, MaterialIssue, User, PermissionAction, PermissionResource, TransactionType, InventoryTransaction, ValuationMethod, Category, StorageLocation } from '../types';
import MaterialIssueForm from '../components/MaterialIssueForm';
import IssuePrint from '../components/IssuePrint';

interface Props {
  inventory: InventoryItem[];
  issues: MaterialIssue[];
  transactions: InventoryTransaction[];
  currentUser: User;
  users: User[];
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onIssue: (issue: MaterialIssue) => void;
}

const InventoryPage: React.FC<Props> = ({ 
  inventory, issues, transactions, currentUser, users, hasPermission, onIssue 
}) => {
  const [view, setView] = useState<'list' | 'issue' | 'ledger' | 'print'>('list');
  const [activeTab, setActiveTab] = useState<Category>(Category.RAW_MATERIAL);
  const [search, setSearch] = useState('');
  const [valuation, setValuation] = useState<ValuationMethod>(ValuationMethod.WEIGHTED_AVERAGE);
  const [activeIssue, setActiveIssue] = useState<MaterialIssue | undefined>();

  const filteredInv = inventory.filter(i => 
    i.category === activeTab &&
    (i.materialCode.toLowerCase().includes(search.toLowerCase()) || 
     i.materialName.toLowerCase().includes(search.toLowerCase()))
  );

  const totals = useMemo(() => {
    const activeInv = inventory.filter(i => i.category === activeTab);
    return {
      value: activeInv.reduce((sum, i) => sum + i.totalValue, 0),
      count: activeInv.length,
      alerts: activeInv.filter(i => i.closingStock < 10).length // Mock alert threshold
    };
  }, [inventory, activeTab]);

  const nextIssueNumber = useMemo(() => {
    const year = new Date().getFullYear();
    const count = issues.length + 1;
    return `ISS/${year}/${count.toString().padStart(4, '0')}`;
  }, [issues]);

  const getBatchStock = (materialId: string) => {
    // Aggregates transactions by batch number for detailed view
    const batchSummary: Record<string, number> = {};
    transactions
      .filter(t => t.materialId === materialId && t.batchNumber)
      .forEach(t => {
        const qty = t.type === TransactionType.INWARD ? t.quantity : -t.quantity;
        batchSummary[t.batchNumber!] = (batchSummary[t.batchNumber!] || 0) + qty;
      });
    return Object.entries(batchSummary).filter(([_, qty]) => qty > 0);
  };

  const getStockStatus = (inv: InventoryItem) => {
    if (inv.closingStock <= 0) return 'bg-rose-50 text-rose-700 border-rose-200';
    if (inv.closingStock < 10) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  if (view === 'print' && activeIssue) {
    return (
      <div className="relative animate-in fade-in duration-500">
        <div className="fixed top-6 right-6 flex gap-3 print:hidden z-50">
          <button 
            onClick={() => window.print()}
            className="bg-rose-600 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-rose-700 transition-all"
          >
            Print Issue Voucher
          </button>
          <button 
            onClick={() => setView('list')}
            className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold shadow-2xl hover:bg-slate-900 transition-all"
          >
            Back
          </button>
        </div>
        <IssuePrint issue={activeIssue} />
      </div>
    );
  }

  const tabStyle = (cat: Category) => `px-6 py-3 text-sm font-black uppercase tracking-widest transition-all border-b-4 ${
    activeTab === cat ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'
  }`;

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Stock & Warehousing</h1>
          <p className="text-slate-500 font-medium">Real-time valuation and batch-wise tracking.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setView('ledger')}
            className="px-6 py-3 border border-slate-200 rounded-2xl hover:bg-slate-50 font-bold transition-all text-slate-600 flex items-center gap-2"
          >
            📋 Stock Ledger
          </button>
          {activeTab === Category.RAW_MATERIAL && hasPermission(PermissionResource.INVENTORY, PermissionAction.CREATE) && (
            <button
              onClick={() => setView('issue')}
              className="bg-rose-600 text-white px-6 py-3 rounded-2xl hover:bg-rose-700 transition-all shadow-xl shadow-rose-200 flex items-center gap-2 font-bold transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span className="text-xl">📤</span> Create Issue Voucher
            </button>
          )}
        </div>
      </header>

      <div className="flex border-b border-slate-200">
        <button onClick={() => setActiveTab(Category.RAW_MATERIAL)} className={tabStyle(Category.RAW_MATERIAL)}>Raw Materials</button>
        <button onClick={() => setActiveTab(Category.FINISHED_GOODS)} className={tabStyle(Category.FINISHED_GOODS)}>Finished Goods</button>
        <button onClick={() => setActiveTab(Category.CONSUMABLES)} className={tabStyle(Category.CONSUMABLES)}>Consumables</button>
      </div>

      {view === 'issue' ? (
        <MaterialIssueForm
          inventory={inventory.filter(i => i.category === Category.RAW_MATERIAL)}
          currentUser={currentUser}
          users={users}
          nextIssueNumber={nextIssueNumber}
          onSave={(issue) => { onIssue(issue); setActiveIssue(issue); setView('print'); }}
          onCancel={() => setView('list')}
        />
      ) : view === 'ledger' ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm animate-in slide-in-from-right-4 duration-500">
           <header className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">Master Stock Ledger</h3>
              <button onClick={() => setView('list')} className="text-blue-600 font-bold text-sm">Close Ledger</button>
           </header>
           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead className="bg-slate-50 border-b">
                 <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Date/Time</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Transaction</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Batch#</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Material</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Qty Change</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Balance</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {transactions.slice().reverse().map(t => (
                    <tr key={t.id}>
                       <td className="px-6 py-4 text-xs font-bold text-slate-500">{new Date(t.date).toLocaleString()}</td>
                       <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            t.type === TransactionType.INWARD ? 'bg-emerald-50 text-emerald-600' : 
                            t.type === TransactionType.DISPATCH ? 'bg-indigo-50 text-indigo-600' :
                            'bg-rose-50 text-rose-600'
                          }`}>
                             {t.type}
                          </span>
                       </td>
                       <td className="px-6 py-4 text-[10px] font-black text-slate-900 font-mono">{t.batchNumber || '-'}</td>
                       <td className="px-6 py-4 text-xs font-bold text-slate-600">{t.materialCode}</td>
                       <td className={`px-6 py-4 text-right font-black ${t.type === TransactionType.INWARD ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.type === TransactionType.INWARD ? '+' : '-'}{t.quantity}
                       </td>
                       <td className="px-6 py-4 text-right font-black text-slate-900">{t.balanceAfter}</td>
                    </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{activeTab} Valuation</p>
                <p className="text-3xl font-black mt-1">₹{totals.value.toLocaleString()}</p>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active SKUs</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{totals.count}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Managed in {activeTab === Category.FINISHED_GOODS ? 'Warehouse' : 'Stores'}</p>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valuation Method</p>
                <select 
                  value={valuation} 
                  onChange={e => setValuation(e.target.value as ValuationMethod)}
                  className="bg-transparent font-black text-slate-900 outline-none mt-1 w-full"
                >
                   {Object.values(ValuationMethod).map(m => <option key={m} value={m}>{m}</option>)}
                </select>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock Alerts</p>
                <p className={`text-2xl font-black mt-1 ${totals.alerts > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {totals.alerts > 0 ? totals.alerts : 'All Optimal'}
                </p>
             </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end animate-in fade-in duration-500">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Inventory Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Code, Name, Storage Location..."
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
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Item Info</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Inward (Total)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Outward (Total)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Closing Stock</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Value (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInv.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-20 text-center opacity-30">
                       <div className="flex flex-col items-center gap-2">
                          <span className="text-4xl">📦</span>
                          <p className="font-bold uppercase tracking-widest text-xs">No {activeTab} records found</p>
                       </div>
                    </td></tr>
                  ) : (
                    filteredInv.map((inv) => {
                      const batches = getBatchStock(inv.materialId);
                      return (
                        <React.Fragment key={inv.materialId}>
                          <tr className="hover:bg-slate-50 transition-all group">
                            <td className="px-6 py-5">
                              <div className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{inv.materialName}</div>
                              <div className="text-[10px] text-slate-400 font-bold mt-0.5">{inv.materialCode} • {inv.storageLocation}</div>
                            </td>
                            <td className="px-6 py-5 text-center text-sm font-bold text-emerald-600">+{inv.inwardQty}</td>
                            <td className="px-6 py-5 text-center text-sm font-bold text-rose-600">-{inv.issuedQty}</td>
                            <td className="px-6 py-5 text-center">
                              <span className={`px-4 py-1.5 rounded-2xl text-sm font-black border ${getStockStatus(inv)}`}>
                                 {inv.closingStock} <span className="text-[10px] font-normal uppercase">{inv.uom}</span>
                              </span>
                            </td>
                            <td className="px-6 py-5 text-right">
                               <div className="text-sm font-black text-slate-900">₹{inv.totalValue.toLocaleString()}</div>
                               <div className="text-[9px] text-slate-400 font-bold uppercase">Rate: ₹{inv.averageRate.toFixed(2)}</div>
                            </td>
                          </tr>
                          {batches.length > 0 && (
                             <tr className="bg-slate-50/30">
                                <td colSpan={5} className="px-10 py-2">
                                   <div className="flex flex-wrap gap-4 border-l-2 border-indigo-200 pl-4">
                                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest w-full">Current Active Batches</p>
                                      {batches.map(([batch, qty]) => (
                                         <div key={batch} className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">
                                            <span className="text-[9px] font-black text-indigo-600 font-mono">{batch}</span>
                                            <div className="w-px h-3 bg-slate-200"></div>
                                            <span className="text-[10px] font-bold text-slate-700">{qty} {inv.uom}</span>
                                         </div>
                                      ))}
                                   </div>
                                </td>
                             </tr>
                          )}
                        </React.Fragment>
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

export default InventoryPage;
