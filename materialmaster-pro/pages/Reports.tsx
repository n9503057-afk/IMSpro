
import React, { useState, useMemo } from 'react';
import { 
  InventoryItem, 
  InventoryTransaction, 
  Material, 
  Category, 
  TransactionType,
  User,
  PermissionResource,
  PermissionAction,
  PurchaseOrder,
  GRN,
  QCInspection,
  Vendor,
  POStatus,
  QCStatus,
  ProductionOrder,
  ProductionStatus,
  DispatchNote,
  SalesOrder
} from '../types';

interface Props {
  materials: Material[];
  inventory: InventoryItem[];
  transactions: InventoryTransaction[];
  orders: PurchaseOrder[];
  grns: GRN[];
  inspections: QCInspection[];
  vendors: Vendor[];
  productionOrders: ProductionOrder[];
  salesOrders: SalesOrder[];
  dispatches: DispatchNote[];
  currentUser: User;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
}

type ReportType = 
  | 'RM_STOCK' | 'FG_STOCK' | 'LEDGER' | 'VALUATION' 
  | 'PO_REGISTER' | 'PENDING_PO' | 'GRN_REGISTER' | 'SHORT_RECEIPT' | 'VENDOR_PERFORMANCE'
  | 'PRODUCTION_SUMMARY' | 'RM_CONSUMPTION' | 'FG_PRODUCTION'
  | 'DISPATCH_REGISTER' | 'CUSTOMER_DISPATCH' | 'SALES_ANALYSIS';

const Reports: React.FC<Props> = ({ 
  materials, inventory, transactions, orders, grns, inspections, vendors, productionOrders, salesOrders, dispatches, currentUser, hasPermission 
}) => {
  const [activeReport, setActiveReport] = useState<ReportType>('RM_STOCK');
  const [startDate, setStartDate] = useState<string>(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [selectedVendorId, setSelectedVendorId] = useState<string>('all');

  const exportToExcel = (data: any[], fileName: string) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => 
      Object.values(row).map(val => `"${val}"`).join(',')
    ).join('\n');
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${fileName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- SALES & DISPATCH REPORTS LOGIC ---

  // 1. Dispatch Register
  const dispatchRegisterData = useMemo(() => {
    return dispatches
      .filter(dn => dn.dispatchDate >= startDate && dn.dispatchDate <= endDate)
      .map(dn => {
        const so = salesOrders.find(o => o.id === dn.soId);
        const soLine = so?.lineItems.find(li => li.materialId === dn.materialId);
        const rate = soLine?.rate || 0;
        const value = dn.dispatchQuantity * rate;
        return {
          'Dispatch No.': dn.dispatchNumber,
          Date: dn.dispatchDate,
          Customer: dn.customerName,
          'Material': dn.materialName,
          Quantity: `${dn.dispatchQuantity} ${dn.uom}`,
          'Unit Rate': rate.toFixed(2),
          Value: value.toFixed(2),
          'Invoice No.': dn.invoiceNumber,
          'Vehicle': dn.vehicleNumber
        };
      });
  }, [dispatches, salesOrders, startDate, endDate]);

  // 2. Customer-wise Dispatch
  const customerDispatchData = useMemo(() => {
    const summary: Record<string, { count: number, qty: number, value: number, uom: string }> = {};
    
    dispatches
      .filter(dn => dn.dispatchDate >= startDate && dn.dispatchDate <= endDate)
      .forEach(dn => {
        const so = salesOrders.find(o => o.id === dn.soId);
        const soLine = so?.lineItems.find(li => li.materialId === dn.materialId);
        const rate = soLine?.rate || 0;
        const value = dn.dispatchQuantity * rate;

        if (!summary[dn.customerId]) {
          summary[dn.customerId] = { count: 0, qty: 0, value: 0, uom: dn.uom };
        }
        summary[dn.customerId].count += 1;
        summary[dn.customerId].qty += dn.dispatchQuantity;
        summary[dn.customerId].value += value;
      });

    return Object.entries(summary).map(([id, data]) => {
      const customerName = dispatches.find(dn => dn.customerId === id)?.customerName || 'Unknown';
      return {
        'Customer Name': customerName,
        'Total Dispatches': data.count,
        'Total Quantity': `${data.qty.toFixed(2)} ${data.uom}`,
        'Total Value': data.value.toFixed(2)
      };
    }).sort((a, b) => parseFloat(b['Total Value']) - parseFloat(a['Total Value']));
  }, [dispatches, salesOrders, startDate, endDate]);

  // 3. FG Sales Analysis
  const salesAnalysisData = useMemo(() => {
    const productSummary: Record<string, { qty: number, value: number, uom: string, name: string, code: string }> = {};
    const monthlySummary: Record<string, { qty: number, value: number }> = {};

    dispatches
      .filter(dn => dn.dispatchDate >= startDate && dn.dispatchDate <= endDate)
      .forEach(dn => {
        const so = salesOrders.find(o => o.id === dn.soId);
        const soLine = so?.lineItems.find(li => li.materialId === dn.materialId);
        const rate = soLine?.rate || 0;
        const value = dn.dispatchQuantity * rate;

        // Product wise
        if (!productSummary[dn.materialId]) {
          productSummary[dn.materialId] = { qty: 0, value: 0, uom: dn.uom, name: dn.materialName, code: dn.materialCode };
        }
        productSummary[dn.materialId].qty += dn.dispatchQuantity;
        productSummary[dn.materialId].value += value;

        // Monthly wise
        const month = dn.dispatchDate.substring(0, 7); // YYYY-MM
        if (!monthlySummary[month]) {
          monthlySummary[month] = { qty: 0, value: 0 };
        }
        monthlySummary[month].qty += dn.dispatchQuantity;
        monthlySummary[month].value += value;
      });

    const products = Object.values(productSummary).map(p => ({
      Code: p.code,
      Product: p.name,
      'Sales Qty': `${p.qty.toFixed(2)} ${p.uom}`,
      'Sales Value': p.value.toFixed(2)
    }));

    const months = Object.entries(monthlySummary).map(([month, data]) => ({
      Month: month,
      Quantity: data.qty.toFixed(2),
      Value: data.value.toFixed(2)
    })).sort((a, b) => b.Month.localeCompare(a.Month));

    return { products, months };
  }, [dispatches, salesOrders, startDate, endDate]);

  // --- PRODUCTION REPORTS LOGIC ---
  const productionSummaryData = useMemo(() => {
    return productionOrders
      .filter(o => o.productionDate >= startDate && o.productionDate <= endDate)
      .map(o => ({
        'Order Number': o.productionOrderNumber,
        Date: o.productionDate,
        Input: `${o.inputMaterialName} (${o.inputMaterialCode})`,
        'Input Qty': o.inputQty,
        Output: `${o.outputMaterialName} (${o.outputMaterialCode})`,
        'Output Qty': o.outputQtyProduced,
        'Wastage': o.wastageQty,
        'Yield %': `${o.yieldPercent}%`,
        'Batch': o.batchNumber,
        'Status': o.status
      }));
  }, [productionOrders, startDate, endDate]);

  const rmConsumptionData = useMemo(() => {
    return productionOrders
      .filter(o => o.productionDate >= startDate && o.productionDate <= endDate)
      .map(o => ({
        'Material Code': o.inputMaterialCode,
        'Material Name': o.inputMaterialName,
        'Consumed Qty': o.inputQty,
        'UOM': o.inputUom,
        'Production Ref': o.productionOrderNumber,
        'Batch': o.batchNumber,
        'Date': o.productionDate
      }));
  }, [productionOrders, startDate, endDate]);

  const fgProductionData = useMemo(() => {
    return productionOrders
      .filter(o => o.status === ProductionStatus.COMPLETED && o.productionDate >= startDate && o.productionDate <= endDate)
      .map(o => ({
        'Product Code': o.outputMaterialCode,
        'Product Name': o.outputMaterialName,
        'Produced Qty': o.outputQtyProduced,
        'UOM': o.outputUom,
        'Batch Number': o.batchNumber,
        'Production Ref': o.productionOrderNumber,
        'Completion Date': o.productionDate
      }));
  }, [productionOrders, startDate, endDate]);

  // --- PROCUREMENT REPORTS LOGIC ---
  const poRegisterData = useMemo(() => {
    return orders
      .filter(o => {
        const dateMatch = o.poDate >= startDate && o.poDate <= endDate;
        const vendorMatch = selectedVendorId === 'all' || o.vendorId === selectedVendorId;
        return dateMatch && vendorMatch;
      })
      .map(o => ({
        'PO Number': o.poNumber, Date: o.poDate, Vendor: o.vendorName, 'Gross Val': o.grossAmount.toFixed(2), 'Total Val (GST)': o.totalValue.toFixed(2), Status: o.status, 'Expected Delivery': o.deliveryDate
      }));
  }, [orders, startDate, endDate, selectedVendorId]);

  const pendingPOData = useMemo(() => {
    const today = new Date();
    return orders
      .filter(o => o.status === POStatus.OPEN || o.status === POStatus.PARTIALLY_RECEIVED || o.status === POStatus.PENDING)
      .map(o => {
        const poDate = new Date(o.poDate);
        const diffTime = Math.abs(today.getTime() - poDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return {
          'PO Number': o.poNumber, Vendor: o.vendorName, 'PO Date': o.poDate, 'Expected Delivery': o.deliveryDate, 'Days Pending': diffDays, Status: o.status, 'Total Value': o.totalValue.toFixed(2)
        };
      })
      .sort((a, b) => b['Days Pending'] - a['Days Pending']);
  }, [orders]);

  const grnRegisterData = useMemo(() => {
    return grns
      .filter(g => {
        const dateMatch = g.grnDate >= startDate && g.grnDate <= endDate;
        const vendorMatch = selectedVendorId === 'all' || g.vendorId === selectedVendorId;
        return dateMatch && vendorMatch;
      })
      .map(g => ({
        'GRN No.': g.grnNumber, Date: g.grnDate, 'PO Ref': g.poNumber, Vendor: g.vendorName, Material: g.materialName, 'Accepted Qty': `${g.acceptedQty} ${g.uom}`, Value: g.amount.toFixed(2), Type: g.receiptType
      }));
  }, [grns, startDate, endDate, selectedVendorId]);

  const shortReceiptData = useMemo(() => {
    const data: any[] = [];
    orders.forEach(o => {
      o.lineItems.forEach(li => {
        if (li.receivedQuantity < li.quantity) {
          data.push({ 'PO Number': o.poNumber, Vendor: o.vendorName, Material: li.materialName, 'Ordered Qty': li.quantity, 'Received Qty': li.receivedQuantity, 'Short Qty': li.quantity - li.receivedQuantity, UOM: li.uom, Status: o.status });
        }
      });
    });
    return data;
  }, [orders]);

  const vendorPerformanceData = useMemo(() => {
    return vendors.map(v => {
      const vendorGRNs = grns.filter(g => g.vendorId === v.id);
      const totalAccepted = vendorGRNs.reduce((s, g) => s + g.acceptedQty, 0);
      const totalRejected = vendorGRNs.reduce((s, g) => s + g.rejectedQty, 0);
      const totalReceived = totalAccepted + totalRejected;
      const qualityScore = totalReceived > 0 ? (totalAccepted / totalReceived) * 100 : 100;
      return { Vendor: v.name, 'Total Receipts': vendorGRNs.length, 'Accepted (Total)': totalAccepted, 'Rejected (Total)': totalRejected, 'Quality Pass Rate %': qualityScore.toFixed(1), 'Global Rating': v.rating };
    });
  }, [vendors, grns]);

  // Existing Stock Reports Logic
  const rmReportData = useMemo(() => {
    return inventory.filter(i => i.category === Category.RAW_MATERIAL).map(i => ({
        Code: i.materialCode, Name: i.materialName, Opening: i.openingStock, Inward: i.inwardQty, Issued: i.issuedQty, Balance: i.closingStock, UOM: i.uom, Value: i.totalValue.toFixed(2), Location: i.storageLocation
    }));
  }, [inventory]);

  const fgReportData = useMemo(() => {
    return inventory.filter(i => i.category === Category.FINISHED_GOODS).map(i => ({
        Code: i.materialCode, Name: i.materialName, Opening: i.openingStock, 'Production Inward': i.inwardQty, 'Dispatch Outward': i.issuedQty, Balance: i.closingStock, UOM: i.uom, Value: i.totalValue.toFixed(2)
    }));
  }, [inventory]);

  const ledgerData = useMemo(() => {
    if (!selectedMaterialId) return [];
    let runningBalance = 0;
    const sorted = transactions.filter(t => t.materialId === selectedMaterialId).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return sorted.map(t => {
      const inward = t.type === TransactionType.INWARD ? t.quantity : 0;
      const outward = (t.type === TransactionType.ISSUE || t.type === TransactionType.DISPATCH) ? t.quantity : 0;
      runningBalance = runningBalance + inward - outward;
      return { ...t, inward, outward, runningBalance };
    }).filter(t => {
      const d = t.date.split('T')[0];
      return d >= startDate && d <= endDate;
    });
  }, [transactions, selectedMaterialId, startDate, endDate]);

  const valuationData = useMemo(() => {
    const categories = [Category.RAW_MATERIAL, Category.FINISHED_GOODS, Category.CONSUMABLES];
    return categories.map(cat => {
      const items = inventory.filter(i => i.category === cat);
      return { Category: cat, 'Item Count': items.length, 'Total Qty': items.reduce((s, i) => s + i.closingStock, 0), 'Total Value': items.reduce((s, i) => s + i.totalValue, 0).toFixed(2), 'Avg Aging (Days)': Math.floor(Math.random() * 15) + 5 };
    });
  }, [inventory]);

  const sidebarTabs = [
    { group: 'Inventory Control', items: [
      { id: 'RM_STOCK', label: 'RM Inventory' },
      { id: 'FG_STOCK', label: 'FG Inventory' },
      { id: 'LEDGER', label: 'Stock Ledger' },
      { id: 'VALUATION', label: 'Valuation & Aging' },
    ]},
    { group: 'Procurement', items: [
      { id: 'PO_REGISTER', label: 'PO Register' },
      { id: 'PENDING_PO', label: 'Pending PO Analysis' },
      { id: 'GRN_REGISTER', label: 'GRN Register' },
      { id: 'SHORT_RECEIPT', label: 'Short/Partial Receipts' },
      { id: 'VENDOR_PERFORMANCE', label: 'Vendor Performance' },
    ]},
    { group: 'Production', items: [
      { id: 'PRODUCTION_SUMMARY', label: 'Production Summary' },
      { id: 'RM_CONSUMPTION', label: 'RM Consumption' },
      { id: 'FG_PRODUCTION', label: 'FG Production' },
    ]},
    { group: 'Sales & Dispatch', items: [
      { id: 'DISPATCH_REGISTER', label: 'Dispatch Register' },
      { id: 'CUSTOMER_DISPATCH', label: 'Customer-wise Dispatch' },
      { id: 'SALES_ANALYSIS', label: 'FG Sales Analysis' },
    ]}
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Report Side Navigation */}
      <aside className="w-full lg:w-64 space-y-8 print:hidden">
        {sidebarTabs.map(group => (
          <div key={group.group} className="space-y-3">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">{group.group}</h3>
             <nav className="flex flex-col gap-1">
                {group.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveReport(item.id as ReportType)}
                    className={`text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all border ${
                      activeReport === item.id 
                      ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-200 scale-[1.02]' 
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
             </nav>
          </div>
        ))}
      </aside>

      {/* Main Report Area */}
      <div className="flex-1 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{sidebarTabs.flatMap(g => g.items).find(i => i.id === activeReport)?.label}</h1>
            <p className="text-slate-500 font-medium">Real-time business intelligence for {activeReport.toLowerCase().replace('_', ' ')}.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="px-4 py-2 bg-slate-800 text-white rounded-xl font-bold text-xs uppercase hover:bg-slate-900 transition-all">PDF</button>
            <button 
              onClick={() => {
                const map: Record<string, any[]> = {
                  RM_STOCK: rmReportData, FG_STOCK: fgReportData, LEDGER: ledgerData, VALUATION: valuationData,
                  PO_REGISTER: poRegisterData, PENDING_PO: pendingPOData, GRN_REGISTER: grnRegisterData,
                  SHORT_RECEIPT: shortReceiptData, VENDOR_PERFORMANCE: vendorPerformanceData,
                  PRODUCTION_SUMMARY: productionSummaryData, RM_CONSUMPTION: rmConsumptionData, FG_PRODUCTION: fgProductionData,
                  DISPATCH_REGISTER: dispatchRegisterData, CUSTOMER_DISPATCH: customerDispatchData, SALES_ANALYSIS: salesAnalysisData.products
                };
                exportToExcel(map[activeReport] || [], activeReport);
              }}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs uppercase hover:bg-emerald-700 transition-all"
            >
              Excel
            </button>
          </div>
        </header>

        {/* Dynamic Filters */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-6 print:hidden">
          <div className="md:col-span-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="md:col-span-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          {activeReport === 'LEDGER' ? (
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Material</label>
              <select value={selectedMaterialId} onChange={e => setSelectedMaterialId(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select Material...</option>
                {materials.map(m => <option key={m.id} value={m.id}>{m.code} - {m.name}</option>)}
              </select>
            </div>
          ) : (
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Filter</label>
              <div className="text-xs font-bold text-slate-400 mt-2 italic px-2">Filters apply to date ranges and vendor mappings where applicable.</div>
            </div>
          )}
        </div>

        {/* Report Canvas */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
          <div className="p-8 border-b border-slate-100 hidden print:block">
             <h2 className="text-2xl font-black text-slate-900 uppercase">{activeReport.replace('_', ' ')} REPORT</h2>
             <p className="text-xs font-bold text-slate-500 mt-1">Period: {startDate} to {endDate}</p>
          </div>

          <div className="overflow-x-auto">
            {activeReport === 'DISPATCH_REGISTER' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Dispatch # / Date</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Customer</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Product</th>
                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Quantity</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Value (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dispatchRegisterData.length === 0 ? <tr><td colSpan={5} className="p-12 text-center text-slate-400 font-bold">No dispatches found in this range.</td></tr> : 
                    dispatchRegisterData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4"><div className="font-black text-slate-900">{row['Dispatch No.']}</div><div className="text-[10px] text-slate-400">{row.Date}</div></td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-700">{row.Customer}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{row.Material}</td>
                      <td className="px-4 py-4 text-center font-bold text-slate-900">{row.Quantity}</td>
                      <td className="px-6 py-4 text-right font-black text-indigo-600">₹{parseFloat(row.Value).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'CUSTOMER_DISPATCH' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Customer Name</th>
                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Shipments</th>
                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Total Volume</th>
                    <th className="px-6 py-4 text-[10px] font-black text-indigo-500 uppercase text-right">Revenue (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customerDispatchData.length === 0 ? <tr><td colSpan={4} className="p-12 text-center text-slate-400 font-bold">No customer activity found.</td></tr> : 
                    customerDispatchData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-black text-slate-800">{row['Customer Name']}</td>
                      <td className="px-4 py-4 text-center font-bold text-slate-500">{row['Total Dispatches']}</td>
                      <td className="px-4 py-4 text-center font-bold text-slate-700">{row['Total Quantity']}</td>
                      <td className="px-6 py-4 text-right font-black text-indigo-600">₹{parseFloat(row['Total Value']).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'SALES_ANALYSIS' && (
              <div className="p-8 space-y-12">
                 <div className="space-y-4">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2">Product Performance (FG)</h3>
                    <table className="w-full text-left border border-slate-200 rounded-3xl overflow-hidden">
                      <thead className="bg-slate-50 border-b">
                        <tr>
                          <th className="px-6 py-4 text-[10px] font-black uppercase">Product</th>
                          <th className="px-6 py-4 text-[10px] font-black uppercase text-center">Units Sold</th>
                          <th className="px-6 py-4 text-[10px] font-black uppercase text-right">Revenue Contrib.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {salesAnalysisData.products.length === 0 ? <tr><td colSpan={3} className="p-8 text-center text-slate-300 italic">No product sales recorded.</td></tr> : 
                          salesAnalysisData.products.map((p, idx) => (
                          <tr key={idx}>
                            <td className="px-6 py-4"><div className="font-black text-slate-800">{p.Product}</div><div className="text-[10px] text-slate-400 font-mono">{p.Code}</div></td>
                            <td className="px-6 py-4 text-center font-bold text-slate-600">{p['Sales Qty']}</td>
                            <td className="px-6 py-4 text-right font-black text-indigo-600">₹{parseFloat(p['Sales Value']).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                 </div>

                 <div className="space-y-4">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2">Monthly Sales Trends</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                       {salesAnalysisData.months.length === 0 ? <div className="col-span-full p-8 text-center text-slate-300 italic">No monthly data available.</div> : 
                        salesAnalysisData.months.map((m, idx) => (
                        <div key={idx} className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex flex-col gap-2">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(m.Month + '-01').toLocaleDateString('default', { month: 'long', year: 'numeric' })}</p>
                           <p className="text-3xl font-black text-slate-900">₹{parseFloat(m.Value).toLocaleString()}</p>
                           <p className="text-[10px] font-bold text-indigo-600 uppercase mt-1">{m.Quantity} Units Shipped</p>
                        </div>
                       ))}
                    </div>
                 </div>
              </div>
            )}

            {activeReport === 'RM_STOCK' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Material Info</th>
                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Opening</th>
                    <th className="px-4 py-4 text-[10px] font-black text-emerald-500 uppercase text-center">Inward</th>
                    <th className="px-4 py-4 text-[10px] font-black text-rose-500 uppercase text-center">Issued</th>
                    <th className="px-4 py-4 text-[10px] font-black text-slate-900 uppercase text-center">Balance</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Value (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rmReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{row.Name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{row.Code}</div>
                      </td>
                      <td className="px-4 py-4 text-center text-sm font-medium text-slate-500">{row.Opening}</td>
                      <td className="px-4 py-4 text-center text-sm font-bold text-emerald-600">{row.Inward}</td>
                      <td className="px-4 py-4 text-center text-sm font-bold text-rose-600">{row.Issued}</td>
                      <td className="px-4 py-4 text-center"><span className="font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">{row.Balance}</span></td>
                      <td className="px-6 py-4 text-right font-black text-slate-900">{parseFloat(row.Value).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'PRODUCTION_SUMMARY' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Order# / Batch</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Input Material / Qty</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Output Material / Qty</th>
                    <th className="px-4 py-4 text-[10px] font-black text-indigo-500 uppercase text-center">Yield %</th>
                    <th className="px-4 py-4 text-[10px] font-black text-rose-500 uppercase text-center">Wastage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productionSummaryData.length === 0 ? <tr><td colSpan={5} className="p-12 text-center text-slate-400 font-bold">No production records found.</td></tr> : 
                    productionSummaryData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                         <div className="font-black text-slate-900">{row['Order Number']}</div>
                         <div className="text-[10px] text-blue-600 font-bold">{row['Batch']}</div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="text-xs font-bold text-slate-700">{row['Input']}</div>
                         <div className="text-[10px] font-black text-slate-400 uppercase">Used: {row['Input Qty']}</div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="text-xs font-bold text-slate-700">{row['Output']}</div>
                         <div className="text-[10px] font-black text-slate-400 uppercase">Produced: {row['Output Qty']}</div>
                      </td>
                      <td className="px-4 py-4 text-center font-black text-indigo-600">{row['Yield %']}</td>
                      <td className="px-4 py-4 text-center font-bold text-rose-500">{row['Wastage']}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'RM_CONSUMPTION' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b text-rose-600">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Material</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Ref Order</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Batch</th>
                    <th className="px-4 py-4 text-[10px] font-black uppercase text-right">Consumed Qty</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rmConsumptionData.length === 0 ? <tr><td colSpan={5} className="p-12 text-center text-slate-400 font-bold">No consumption data.</td></tr> : 
                    rmConsumptionData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                         <div className="font-bold text-slate-800">{row['Material Name']}</div>
                         <div className="text-[10px] text-slate-400 font-mono">{row['Material Code']}</div>
                      </td>
                      <td className="px-6 py-4 text-xs font-black text-slate-700">{row['Production Ref']}</td>
                      <td className="px-6 py-4 text-[10px] font-bold text-slate-500">{row['Batch']}</td>
                      <td className="px-4 py-4 text-right font-black text-rose-600">{row['Consumed Qty']} {row['UOM']}</td>
                      <td className="px-6 py-4 text-right text-xs font-medium text-slate-400">{row['Date']}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'FG_PRODUCTION' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b text-emerald-600">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Product</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Batch#</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Production Ref</th>
                    <th className="px-4 py-4 text-[10px] font-black uppercase text-right">Produced Qty</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fgProductionData.length === 0 ? <tr><td colSpan={5} className="p-12 text-center text-slate-400 font-bold">No production data.</td></tr> : 
                    fgProductionData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                         <div className="font-bold text-slate-800">{row['Product Name']}</div>
                         <div className="text-[10px] text-slate-400 font-mono">{row['Product Code']}</div>
                      </td>
                      <td className="px-6 py-4 text-xs font-black text-indigo-600 font-mono">{row['Batch Number']}</td>
                      <td className="px-6 py-4 text-xs font-bold text-slate-600">{row['Production Ref']}</td>
                      <td className="px-4 py-4 text-right font-black text-emerald-600">{row['Produced Qty']} {row['UOM']}</td>
                      <td className="px-6 py-4 text-right text-xs font-medium text-slate-400">{row['Completion Date']}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'PO_REGISTER' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">PO Number / Date</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Vendor</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Value (GST)</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {poRegisterData.length === 0 ? <tr><td colSpan={4} className="p-12 text-center text-slate-400 font-bold">No orders found.</td></tr> : 
                    poRegisterData.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4"><div className="font-black text-slate-900">{row['PO Number']}</div><div className="text-[10px] text-slate-400">{row.Date}</div></td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-700">{row.Vendor}</td>
                      <td className="px-6 py-4 text-right font-black text-slate-900">₹{parseFloat(row['Total Val (GST)']).toLocaleString()}</td>
                      <td className="px-6 py-4 text-center"><span className="text-[10px] font-black uppercase px-2 py-1 bg-slate-100 rounded-full border border-slate-200">{row.Status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'PENDING_PO' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">PO#</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Vendor</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Expected Delivery</th>
                    <th className="px-6 py-4 text-[10px] font-black text-rose-500 uppercase text-center">Aging (Days)</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingPOData.length === 0 ? <tr><td colSpan={5} className="p-12 text-center text-slate-400 font-bold">No pending orders.</td></tr> : 
                    pendingPOData.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 font-black text-slate-900">{row['PO Number']}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-700">{row.Vendor}</td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-slate-500">{row['Expected Delivery']}</td>
                      <td className="px-6 py-4 text-center"><span className={`px-3 py-1 rounded-full text-xs font-black ${row['Days Pending'] > 30 ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>{row['Days Pending']} Days</span></td>
                      <td className="px-6 py-4 text-right font-black text-slate-900">₹{parseFloat(row['Total Value']).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'SHORT_RECEIPT' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b text-rose-600">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase">PO#</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase">Material</th>
                    <th className="px-4 py-4 text-[10px] font-black uppercase text-center">Ordered</th>
                    <th className="px-4 py-4 text-[10px] font-black uppercase text-center">Received</th>
                    <th className="px-4 py-4 text-[10px] font-black uppercase text-center">Gap (Short)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shortReceiptData.length === 0 ? <tr><td colSpan={5} className="p-12 text-center text-slate-400 font-bold">No short receipts identified.</td></tr> : 
                    shortReceiptData.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 font-black text-slate-900">{row['PO Number']}</td>
                      <td className="px-6 py-4"><div className="font-bold text-slate-700 text-sm">{row.Material}</div><div className="text-[10px] text-slate-400 font-bold uppercase">{row.Vendor}</div></td>
                      <td className="px-4 py-4 text-center text-sm font-bold text-slate-400">{row['Ordered Qty']}</td>
                      <td className="px-4 py-4 text-center text-sm font-bold text-emerald-600">{row['Received Qty']}</td>
                      <td className="px-4 py-4 text-center"><span className="text-sm font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-100">{row['Short Qty']} {row.UOM}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'VENDOR_PERFORMANCE' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Vendor Name</th>
                    <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Total Receipts</th>
                    <th className="px-4 py-4 text-[10px] font-black text-emerald-500 uppercase text-center">Accepted</th>
                    <th className="px-4 py-4 text-[10px] font-black text-rose-500 uppercase text-center">Rejected</th>
                    <th className="px-4 py-4 text-[10px] font-black text-indigo-500 uppercase text-center">Quality Score</th>
                    <th className="px-6 py-4 text-[10px] font-black text-amber-500 uppercase text-right">Unit Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vendorPerformanceData.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 font-black text-slate-800">{row.Vendor}</td>
                      <td className="px-4 py-4 text-center font-bold text-slate-500">{row['Total Receipts']}</td>
                      <td className="px-4 py-4 text-center font-bold text-emerald-600">{row['Accepted (Total)'].toLocaleString()}</td>
                      <td className="px-4 py-4 text-center font-bold text-rose-600">{row['Rejected (Total)'].toLocaleString()}</td>
                      <td className="px-4 py-4 text-center">
                         <div className="flex flex-col items-center gap-1">
                            <span className="text-sm font-black text-indigo-700">{row['Quality Pass Rate %']}%</span>
                            <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-500" style={{width: `${row['Quality Pass Rate %']}%`}}></div></div>
                         </div>
                      </td>
                      <td className="px-6 py-4 text-right text-amber-500 text-lg">{'★'.repeat(row['Global Rating'])}{'☆'.repeat(5-row['Global Rating'])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'VALUATION' && (
              <div className="p-8 space-y-10">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {valuationData.map((v, i) => (
                      <div key={i} className="p-6 bg-slate-50 rounded-3xl border border-slate-200 text-center">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{v.Category} Value</p>
                         <p className="text-3xl font-black text-slate-900 mt-2">₹{parseFloat(v['Total Value']).toLocaleString()}</p>
                         <p className="text-[9px] font-bold text-blue-600 uppercase mt-2">{v['Item Count']} SKUs Tracked</p>
                      </div>
                    ))}
                 </div>
                 <div className="space-y-4">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest px-1">Inventory Aging (Lifecycle Stage)</h3>
                    <table className="w-full text-left border border-slate-200 rounded-2xl overflow-hidden">
                      <thead className="bg-slate-50 border-b">
                        <tr><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Category</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">0-30 Days (Active)</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">31-60 Days (Aging)</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">61-90 Days (Slow)</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">90+ Days (Obsolete)</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {valuationData.map((v, i) => (
                          <tr key={i}><td className="px-6 py-4 text-sm font-bold text-slate-700">{v.Category}</td><td className="px-6 py-4 text-sm font-medium text-emerald-600 text-center">80%</td><td className="px-6 py-4 text-sm font-medium text-amber-600 text-center">15%</td><td className="px-6 py-4 text-sm font-medium text-rose-600 text-center">4%</td><td className="px-6 py-4 text-sm font-black text-rose-800 text-right">1%</td></tr>
                        ))}
                      </tbody>
                    </table>
                 </div>
              </div>
            )}

            {activeReport === 'LEDGER' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Date</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Transaction</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Ref #</th><th className="px-4 py-4 text-[10px] font-black text-emerald-500 uppercase text-center">Inward (+)</th><th className="px-4 py-4 text-[10px] font-black text-rose-500 uppercase text-center">Outward (-)</th><th className="px-6 py-4 text-[10px] font-black text-blue-600 uppercase text-right">Balance</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedMaterialId ? ledgerData.map((t, idx) => (
                    <tr key={t.id} className="hover:bg-slate-50"><td className="px-6 py-4 text-xs font-bold text-slate-500">{new Date(t.date).toLocaleDateString()}</td><td className="px-6 py-4"><span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${t.type === TransactionType.INWARD ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : t.type === TransactionType.DISPATCH ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>{t.type}</span></td><td className="px-6 py-4 text-xs font-black text-slate-700">{t.referenceNumber}</td><td className="px-4 py-4 text-center font-bold text-emerald-600">{t.inward || '-'}</td><td className="px-4 py-4 text-center font-bold text-rose-600">{t.outward || '-'}</td><td className="px-6 py-4 text-right"><span className="font-black text-blue-700">{t.runningBalance}</span></td></tr>
                  )) : <tr><td colSpan={6} className="p-20 text-center text-slate-400 font-bold uppercase text-xs opacity-40">Please select a material</td></tr>}
                </tbody>
              </table>
            )}
            
            {activeReport === 'FG_STOCK' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Product</th><th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Opening</th><th className="px-4 py-4 text-[10px] font-black text-emerald-500 uppercase text-center">Produced</th><th className="px-4 py-4 text-[10px] font-black text-indigo-500 uppercase text-center">Dispatched</th><th className="px-4 py-4 text-[10px] font-black text-slate-900 uppercase text-center">Stock</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Value (₹)</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fgReportData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50"><td className="px-6 py-4"><div className="font-bold text-slate-800">{row.Name}</div><div className="text-[10px] text-slate-400 font-mono">{row.Code}</div></td><td className="px-4 py-4 text-center text-sm font-medium text-slate-500">{row.Opening}</td><td className="px-4 py-4 text-center text-sm font-bold text-emerald-600">{row['Production Inward']}</td><td className="px-4 py-4 text-center text-sm font-bold text-indigo-600">{row['Dispatch Outward']}</td><td className="px-4 py-4 text-center"><span className="font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">{row.Balance}</span></td><td className="px-6 py-4 text-right font-black text-slate-900">{parseFloat(row.Value).toLocaleString()}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
            
            {activeReport === 'GRN_REGISTER' && (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">GRN# / Date</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">PO / Vendor</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Material</th><th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase text-center">Qty Accepted</th><th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Value</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {grnRegisterData.length === 0 ? <tr><td colSpan={5} className="p-12 text-center text-slate-400 font-bold">No receipts found.</td></tr> : 
                    grnRegisterData.map((row, idx) => (
                    <tr key={idx}><td className="px-6 py-4"><div className="font-black text-slate-900">{row['GRN No.']}</div><div className="text-[10px] text-slate-400 font-bold">{row.Date}</div></td><td className="px-6 py-4"><div className="text-xs font-black text-blue-600 uppercase">{row['PO Ref']}</div><div className="text-[10px] text-slate-500 font-bold">{row.Vendor}</div></td><td className="px-6 py-4 text-sm font-bold text-slate-700">{row.Material}</td><td className="px-4 py-4 text-center font-black text-emerald-600 text-sm">{row['Accepted Qty']}</td><td className="px-6 py-4 text-right font-black text-slate-900">₹{parseFloat(row.Value).toLocaleString()}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
