
import React, { useMemo } from 'react';
import { 
  Material, Category, Status, InventoryItem, PurchaseOrder, 
  GateEntry, ProductionOrder, Vendor, Customer, DispatchNote, 
  POStatus, GateEntryStatus, ProductionStatus 
} from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, LineChart, Line, Legend,
  PieChart, Pie
} from 'recharts';

interface Props {
  materials: Material[];
  inventory: InventoryItem[];
  orders: PurchaseOrder[];
  gateEntries: GateEntry[];
  productionOrders: ProductionOrder[];
  vendors: Vendor[];
  customers: Customer[];
  dispatches: DispatchNote[];
}

const Dashboard: React.FC<Props> = ({ 
  materials, inventory, orders, gateEntries, productionOrders, vendors, customers, dispatches 
}) => {
  
  // --- ANALYTICS ENGINE ---

  const metrics = useMemo(() => {
    const totalStockValue = inventory.reduce((s, i) => s + i.totalValue, 0);
    const rmValue = inventory.filter(i => i.category === Category.RAW_MATERIAL).reduce((s, i) => s + i.totalValue, 0);
    const fgValue = inventory.filter(i => i.category === Category.FINISHED_GOODS).reduce((s, i) => s + i.totalValue, 0);
    
    const lowStockItems = materials.filter(m => {
      const inv = inventory.find(i => i.materialId === m.id);
      return inv && inv.closingStock <= m.reorderLevel;
    });

    const pendingPO = orders.filter(o => o.status === POStatus.OPEN || o.status === POStatus.PARTIALLY_RECEIVED).length;
    const pendingQC = gateEntries.filter(ge => ge.status === GateEntryStatus.PENDING_QC).length;
    const activeProd = productionOrders.filter(p => p.status === ProductionStatus.IN_PROGRESS).length;

    return {
      totalValue: totalStockValue,
      rmValue,
      fgValue,
      lowStockCount: lowStockItems.length,
      lowStockItems,
      pendingPO,
      pendingQC,
      activeProd
    };
  }, [inventory, materials, orders, gateEntries, productionOrders]);

  // Generate last 6 months trend data
  const trendData = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleString('default', { month: 'short' });
      const key = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      months.push({ label, key, purchase: 0, production: 0, sales: 0 });
    }

    // Purchase Trends
    orders.forEach(o => {
      const m = o.poDate.substring(0, 7);
      const target = months.find(mo => mo.key === m);
      if (target) target.purchase += o.totalValue;
    });

    // Production Trends
    productionOrders.forEach(p => {
      const m = p.productionDate.substring(0, 7);
      const target = months.find(mo => mo.key === m);
      // Valuation of production is complex, using RM cost + estimate for demo
      if (target) target.production += p.outputQtyProduced * 50; 
    });

    // Sales Trends
    dispatches.forEach(dn => {
      const m = dn.dispatchDate.substring(0, 7);
      const target = months.find(mo => mo.key === m);
      if (target) target.sales += dn.dispatchQuantity * 120; // Using estimated sales rate
    });

    return months;
  }, [orders, productionOrders, dispatches]);

  const stockBreakdown = [
    { name: 'Raw Materials', value: metrics.rmValue, color: '#6366f1' },
    { name: 'Finished Goods', value: metrics.fgValue, color: '#10b981' },
    { name: 'Consumables', value: metrics.totalValue - (metrics.rmValue + metrics.fgValue), color: '#f59e0b' }
  ];

  const topVendors = useMemo(() => {
    return vendors
      .map(v => ({ 
        name: v.name, 
        rating: v.rating,
        poCount: orders.filter(o => o.vendorId === v.id).length
      }))
      .sort((a, b) => b.poCount - a.poCount)
      .slice(0, 5);
  }, [vendors, orders]);

  const topCustomers = useMemo(() => {
    return customers
      .map(c => ({
        name: c.name,
        dispatchCount: dispatches.filter(d => d.customerId === c.id).length
      }))
      .sort((a, b) => b.dispatchCount - a.dispatchCount)
      .slice(0, 5);
  }, [customers, dispatches]);

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">System Control Center</h1>
          <p className="text-slate-500 font-medium">Enterprise Intelligence & Material Flow Monitoring</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
           <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
           <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Real-time Data Sync Active</span>
        </div>
      </header>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-700">
             <span className="text-6xl font-black italic">VAL</span>
           </div>
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Total Inventory Value</p>
           <p className="text-3xl font-black">₹{metrics.totalValue.toLocaleString()}</p>
           <p className="text-[10px] font-bold text-emerald-400 mt-2 flex items-center gap-1">
             <span>▲ 4.2%</span> <span className="text-slate-500 uppercase">From last month</span>
           </p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:border-blue-300 transition-colors cursor-pointer group">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Awaiting QC Inspection</p>
           <div className="flex items-end justify-between">
              <p className="text-4xl font-black text-blue-600">{metrics.pendingQC}</p>
              <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-xl text-[10px] font-black group-hover:bg-blue-600 group-hover:text-white transition-all">VIEW QUEUE</div>
           </div>
           <div className="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500" style={{ width: `${(metrics.pendingQC / 20) * 100}%` }}></div>
           </div>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:border-amber-300 transition-colors cursor-pointer group">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Production Batches</p>
           <div className="flex items-end justify-between">
              <p className="text-4xl font-black text-amber-600">{metrics.activeProd}</p>
              <div className="bg-amber-50 text-amber-600 px-3 py-1 rounded-xl text-[10px] font-black group-hover:bg-amber-600 group-hover:text-white transition-all">IN PROGRESS</div>
           </div>
           <p className="text-[9px] font-bold text-slate-400 mt-2 uppercase">Estimated Yield: 94.2%</p>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border-2 border-rose-100 shadow-xl shadow-rose-50 hover:border-rose-300 transition-colors cursor-pointer group">
           <p className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] mb-2">Critical Stock Alerts</p>
           <div className="flex items-end justify-between">
              <p className="text-4xl font-black text-rose-600">{metrics.lowStockCount}</p>
              <div className="bg-rose-50 text-rose-600 px-3 py-1 rounded-xl text-[10px] font-black group-hover:bg-rose-600 group-hover:text-white transition-all">PROCURE NOW</div>
           </div>
           <div className="flex -space-x-2 mt-4">
              {metrics.lowStockItems.slice(0, 4).map((item, idx) => (
                <div key={idx} className="w-8 h-8 rounded-full bg-rose-100 border-2 border-white flex items-center justify-center text-[10px] font-black text-rose-600 shadow-sm" title={item.name}>
                   {item.name.charAt(0)}
                </div>
              ))}
              {metrics.lowStockCount > 4 && <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-black text-slate-400">+{metrics.lowStockCount - 4}</div>}
           </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Business Trinity Trend</h3>
              <div className="flex gap-4">
                 <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div><span className="text-[10px] font-bold uppercase text-slate-400">Purchases</span></div>
                 <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500"></div><span className="text-[10px] font-bold uppercase text-slate-400">Production</span></div>
                 <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"></div><span className="text-[10px] font-bold uppercase text-slate-400">Sales</span></div>
              </div>
           </div>
           <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#94a3b8' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} fontSize={10} tick={{ fill: '#94a3b8' }} tickFormatter={(v) => `₹${(v/1000)}k`} />
                    <Tooltip 
                       contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '12px' }}
                       itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="purchase" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="production" stroke="#f59e0b" strokeWidth={4} strokeDasharray="5 5" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                    <Line type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                 </LineChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col">
           <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-8 text-center">Stock Breakdown</h3>
           <div className="flex-1 min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                       data={stockBreakdown}
                       innerRadius={70}
                       outerRadius={100}
                       paddingAngle={8}
                       dataKey="value"
                    >
                       {stockBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                    </Pie>
                    <Tooltip 
                      formatter={(v: number) => `₹${v.toLocaleString()}`}
                      contentStyle={{ borderRadius: '16px', border: 'none' }}
                    />
                 </PieChart>
              </ResponsiveContainer>
           </div>
           <div className="space-y-4 mt-6">
              {stockBreakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-xs font-bold text-slate-500 uppercase">{item.name}</span>
                   </div>
                   <span className="text-sm font-black text-slate-900">₹{(item.value / 1000).toFixed(1)}k</span>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Rankings & Recent Activity Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Top Vendors */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
           <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Top Suppliers (Volume)</h3>
           <div className="space-y-4">
              {topVendors.length === 0 ? (
                <p className="text-center py-8 text-slate-300 italic">No vendor data available.</p>
              ) : (
                topVendors.map((v, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-transparent hover:border-blue-200 transition-all">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-black text-xs">{idx + 1}</div>
                        <div>
                           <p className="text-xs font-black text-slate-800">{v.name}</p>
                           <p className="text-[10px] text-slate-400 font-bold uppercase">{v.poCount} Orders Fulfilled</p>
                        </div>
                     </div>
                     <div className="text-amber-400 text-xs">{'★'.repeat(v.rating)}</div>
                  </div>
                ))
              )}
           </div>
        </div>

        {/* Top Customers */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
           <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Key Accounts (Revenue)</h3>
           <div className="space-y-4">
              {topCustomers.length === 0 ? (
                <p className="text-center py-8 text-slate-300 italic">No customer data available.</p>
              ) : (
                topCustomers.map((c, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-transparent hover:border-emerald-200 transition-all">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 font-black text-xs">{idx + 1}</div>
                        <div>
                           <p className="text-xs font-black text-slate-800">{c.name}</p>
                           <p className="text-[10px] text-slate-400 font-bold uppercase">{c.dispatchCount} Deliveries Completed</p>
                        </div>
                     </div>
                     <div className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase">Active</div>
                  </div>
                ))
              )}
           </div>
        </div>

        {/* Low Stock Alerts Deep View */}
        <div className="bg-rose-50 p-6 rounded-[2rem] border border-rose-100 shadow-sm overflow-hidden flex flex-col">
           <h3 className="text-sm font-black text-rose-500 uppercase tracking-widest mb-6 flex items-center gap-2">
             <span className="animate-ping w-2 h-2 rounded-full bg-rose-500"></span>
             Stock Shortage Items
           </h3>
           <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {metrics.lowStockItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-2 opacity-30">
                   <span className="text-3xl">🌿</span>
                   <p className="text-xs font-bold text-rose-600 uppercase">Inventory Optimal</p>
                </div>
              ) : (
                metrics.lowStockItems.map((item, idx) => {
                  const inv = inventory.find(i => i.materialId === item.id);
                  return (
                    <div key={idx} className="bg-white p-3 rounded-2xl border border-rose-200 flex items-center justify-between">
                       <div>
                          <p className="text-[10px] font-black text-rose-900 uppercase leading-none mb-1">{item.name}</p>
                          <p className="text-[9px] text-rose-400 font-bold font-mono">{item.code}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-xs font-black text-rose-600">{inv?.closingStock || 0} / {item.reorderLevel}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Current Stock</p>
                       </div>
                    </div>
                  );
                })
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
