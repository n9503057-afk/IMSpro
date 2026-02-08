
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LoginForm from './components/LoginForm';
import Dashboard from './pages/Dashboard';
import MaterialMaster from './pages/MaterialMaster';
import HSNMaster from './pages/HSNMaster';
import VendorMaster from './pages/VendorMaster';
import CustomerMaster from './pages/CustomerMaster';
import UOMMaster from './pages/UOMMaster';
import UserMaster from './pages/UserMaster';
import PurchaseRequisitions from './pages/PurchaseRequisitions';
import PurchaseOrders from './pages/PurchaseOrders';
import GateEntryPage from './pages/GateEntry';
import QualityInspectionPage from './pages/QualityInspection';
import GRNPage from './pages/GRN';
import InventoryPage from './pages/Inventory';
import ProductionOrdersPage from './pages/ProductionOrders';
import SalesOrdersPage from './pages/SalesOrders';
import DispatchNotePage from './pages/DispatchNote';
import ReportsPage from './pages/Reports';
import { supabase } from './supabaseClient';
import { 
  Material, Category, MaterialType, Status, 
  Vendor, VendorType, VendorStatus,
  Customer, CustomerStatus, PriceList,
  UOMDefinition, UOMConversion,
  User, Department, UserRole, UserStatus, PermissionResource, PermissionAction,
  PurchaseRequisition, PRStatus,
  PurchaseOrder, POStatus,
  GateEntry,
  QCInspection,
  GRN, GRNStatus, ReceiptType,
  InventoryItem, MaterialIssue, InventoryTransaction, TransactionType,
  ProductionOrder, ProductionStatus, StorageLocation,
  SalesOrder, DispatchNote, SOStatus, DispatchStatus
} from './types';
import { INITIAL_UOMS, INITIAL_UOM_CONVERSIONS, ROLE_PERMISSIONS } from './constants';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('ims_auth') === 'true';
  });
  const [uoms, setUOMS] = useState<UOMDefinition[]>([]);
  const [conversions, setConversions] = useState<UOMConversion[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [requisitions, setRequisitions] = useState<PurchaseRequisition[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [gateEntries, setGateEntries] = useState<GateEntry[]>([]);
  const [inspections, setInspections] = useState<QCInspection[]>([]);
  const [grns, setGrns] = useState<GRN[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [issues, setIssues] = useState<MaterialIssue[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [dispatches, setDispatches] = useState<DispatchNote[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // AUTH Logic
  const handleLogin = async (email: string, pass: string): Promise<boolean> => {
    // UPDATED: Use provided admin credentials
    if (email === 'admin@example.com' && pass === 'Arvind@123') {
      sessionStorage.setItem('ims_auth', 'true');
      setIsAuthenticated(true);
      
      const adminUser = users.find(u => u.email === email || u.userId === 'arvind01') || {
        id: 'admin-primary-id',
        userId: 'arvind01',
        name: 'Arvind (Admin)',
        email: 'admin@example.com',
        phone: 'N/A',
        department: Department.ADMIN,
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as User;
      setCurrentUser(adminUser);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    sessionStorage.clear();
    setIsAuthenticated(false);
    setCurrentUser(null);
    window.location.hash = '#/';
  };

  // Initial Load from Supabase
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [
          { data: uomsData }, { data: convData }, { data: matData },
          { data: venData }, { data: custData }, { data: usersData },
          { data: reqData }, { data: poData }, { data: gateData },
          { data: inspData }, { data: grnData }, { data: invData },
          { data: issueData }, { data: transData }, { data: prodData },
          { data: salesData }, { data: dispData }
        ] = await Promise.all([
          supabase.from('uoms').select('*'),
          supabase.from('uom_conversions').select('*'),
          supabase.from('materials').select('*'),
          supabase.from('vendors').select('*'),
          supabase.from('customers').select('*'),
          supabase.from('users').select('*'),
          supabase.from('requisitions').select('*'),
          supabase.from('purchase_orders').select('*'),
          supabase.from('gate_entries').select('*'),
          supabase.from('qc_inspections').select('*'),
          supabase.from('grns').select('*'),
          supabase.from('inventory').select('*'),
          supabase.from('material_issues').select('*'),
          supabase.from('inventory_transactions').select('*'),
          supabase.from('production_orders').select('*'),
          supabase.from('sales_orders').select('*'),
          supabase.from('dispatch_notes').select('*')
        ]);

        if (uomsData) setUOMS(uomsData.length ? uomsData : INITIAL_UOMS);
        if (convData) setConversions(convData.length ? convData : INITIAL_UOM_CONVERSIONS);
        if (matData) setMaterials(matData);
        if (venData) setVendors(venData);
        if (custData) setCustomers(custData);
        if (usersData) {
          setUsers(usersData);
          // UPDATED: Hydrate state with current admin identity
          const current = usersData.find(u => u.email === 'admin@example.com' || u.userId === 'arvind01');
          if (current) setCurrentUser(current);
          else {
              setCurrentUser({
                  id: 'admin-fallback',
                  userId: 'arvind01',
                  name: 'Arvind (Admin)',
                  email: 'admin@example.com',
                  phone: 'N/A',
                  department: Department.ADMIN,
                  role: UserRole.ADMIN,
                  status: UserStatus.ACTIVE,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString()
              } as User);
          }
        }
        if (reqData) setRequisitions(reqData);
        if (poData) setOrders(poData);
        if (gateData) setGateEntries(gateData);
        if (inspData) setInspections(inspData);
        if (grnData) setGrns(grnData);
        if (invData) setInventory(invData);
        if (issueData) setIssues(issueData);
        if (transData) setTransactions(transData);
        if (prodData) setProductionOrders(prodData);
        if (salesData) setSalesOrders(salesData);
        if (dispData) setDispatches(dispData);

      } catch (error) {
        console.error("Supabase sync error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  // Inventory Sync
  useEffect(() => {
    if (loading || !materials.length || !isAuthenticated) return;
    const syncInventoryTable = async () => {
      const missingMaterials = materials.filter(m => !inventory.find(i => i.materialId === m.id));
      if (missingMaterials.length > 0) {
        const newItems: InventoryItem[] = missingMaterials.map(m => ({
          materialId: m.id,
          materialCode: m.code,
          materialName: m.name,
          category: m.category,
          uom: uoms.find(u => u.id === m.uomId)?.symbol || '',
          openingStock: 0, inwardQty: 0, issuedQty: 0, closingStock: 0, averageRate: 0, totalValue: 0, lastReceiptDate: '-', lastIssueDate: '-',
          storageLocation: m.category === Category.FINISHED_GOODS ? StorageLocation.FG_WAREHOUSE : StorageLocation.RM_STORES
        }));
        const { data, error } = await supabase.from('inventory').insert(newItems).select();
        if (!error && data) setInventory(prev => [...prev, ...data]);
      }
    };
    syncInventoryTable();
  }, [materials, loading, isAuthenticated]);

  const hasPermission = (resource: PermissionResource, action: PermissionAction): boolean => {
    if (!currentUser) return false;
    const rolePerms = ROLE_PERMISSIONS[currentUser.role];
    return rolePerms?.[resource]?.includes(action) || false;
  };

  const handleGRNPost = async (grn: GRN) => {
    const po = orders.find(o => o.id === grn.poId);
    if (po) {
      const updatedLineItems = po.lineItems.map(li => {
        if (li.materialId === grn.materialId) return { ...li, receivedQuantity: li.receivedQuantity + grn.acceptedQty };
        return li;
      });
      let newPOStatus = po.status;
      if (grn.receiptType === ReceiptType.SHORT_RECEIPT) newPOStatus = POStatus.CLOSED;
      else if (grn.receiptType === ReceiptType.FULL_RECEIPT) {
        const allDone = updatedLineItems.every(li => li.receivedQuantity >= li.quantity);
        newPOStatus = allDone ? POStatus.CLOSED : POStatus.PARTIALLY_RECEIVED;
      } else newPOStatus = POStatus.PARTIALLY_RECEIVED;
      const updatedPO = { ...po, lineItems: updatedLineItems, status: newPOStatus };
      await supabase.from('purchase_orders').update(updatedPO).eq('id', po.id);
      setOrders(orders.map(o => o.id === po.id ? updatedPO : o));
    }

    const invItem = inventory.find(i => i.materialId === grn.materialId);
    if (invItem) {
      const newInwardQty = invItem.inwardQty + grn.acceptedQty;
      const newClosingStock = invItem.closingStock + grn.acceptedQty;
      const currentTotalValue = invItem.closingStock * invItem.averageRate;
      const newReceiptValue = grn.acceptedQty * grn.rate;
      const newAverageRate = newClosingStock > 0 ? (currentTotalValue + newReceiptValue) / newClosingStock : grn.rate;
      const updatedInv = { ...invItem, inwardQty: newInwardQty, closingStock: newClosingStock, averageRate: newAverageRate, totalValue: newClosingStock * newAverageRate, lastReceiptDate: grn.grnDate };
      await supabase.from('inventory').update(updatedInv).eq('materialId', grn.materialId);
      setInventory(inventory.map(i => i.materialId === grn.materialId ? updatedInv : i));
      const transaction: InventoryTransaction = { id: crypto.randomUUID(), materialId: grn.materialId, materialCode: grn.materialCode, date: new Date().toISOString(), type: TransactionType.INWARD, referenceId: grn.id, referenceNumber: grn.grnNumber, batchNumber: grn.batchNumber, quantity: grn.acceptedQty, rate: grn.rate, balanceAfter: newClosingStock };
      await supabase.from('inventory_transactions').insert(transaction);
      setTransactions([...transactions, transaction]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-black tracking-widest uppercase">Syncing Enterprise Identity...</h2>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <Router>
      <Layout 
        currentUser={currentUser} 
        allUsers={users} 
        onUserSwitch={setCurrentUser} 
        hasPermission={hasPermission}
        onLogout={handleLogout}
      >
        <Routes>
          <Route path="/" element={<Dashboard materials={materials} inventory={inventory} orders={orders} gateEntries={gateEntries} productionOrders={productionOrders} vendors={vendors} customers={customers} dispatches={dispatches} />} />
          <Route path="/requisitions" element={hasPermission(PermissionResource.REQUISITION, PermissionAction.VIEW) ? (<PurchaseRequisitions requisitions={requisitions} materials={materials} uoms={uoms} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (pr) => { await supabase.from('requisitions').insert(pr); setRequisitions([...requisitions, pr]); }} onUpdate={async (upd) => { await supabase.from('requisitions').update(upd).eq('id', upd.id); setRequisitions(requisitions.map(r => r.id === upd.id ? upd : r)); }} onDelete={async (id) => { await supabase.from('requisitions').delete().eq('id', id); setRequisitions(requisitions.filter(r => r.id !== id)); }} />) : <Navigate to="/" />} />
          <Route path="/orders" element={hasPermission(PermissionResource.PO, PermissionAction.VIEW) ? (<PurchaseOrders orders={orders} vendors={vendors} materials={materials} uoms={uoms} requisitions={requisitions} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (po) => { await supabase.from('purchase_orders').insert(po); setOrders([...orders, po]); }} onUpdate={async (upd) => { await supabase.from('purchase_orders').update(upd).eq('id', upd.id); setOrders(orders.map(o => o.id === upd.id ? upd : o)); }} onDelete={async (id) => { await supabase.from('purchase_orders').delete().eq('id', id); setOrders(orders.filter(o => o.id !== id)); }} />) : <Navigate to="/" />} />
          <Route path="/gate-entries" element={hasPermission(PermissionResource.GATE_ENTRY, PermissionAction.VIEW) ? (<GateEntryPage gateEntries={gateEntries} orders={orders} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (ge) => { await supabase.from('gate_entries').insert(ge); setGateEntries([...gateEntries, ge]); }} onUpdate={async (upd) => { await supabase.from('gate_entries').update(upd).eq('id', upd.id); setGateEntries(gateEntries.map(g => g.id === upd.id ? upd : g)); }} onDelete={async (id) => { await supabase.from('gate_entries').delete().eq('id', id); setGateEntries(gateEntries.filter(g => g.id !== id)); }} />) : <Navigate to="/" />} />
          <Route path="/quality" element={hasPermission(PermissionResource.INSPECTION, PermissionAction.VIEW) ? (<QualityInspectionPage inspections={inspections} gateEntries={gateEntries} orders={orders} materials={materials} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (qc) => { await supabase.from('qc_inspections').insert(qc); setInspections([...inspections, qc]); }} onUpdate={async (upd) => { await supabase.from('qc_inspections').update(upd).eq('id', upd.id); setInspections(inspections.map(q => q.id === upd.id ? upd : q)); }} onDelete={async (id) => { await supabase.from('qc_inspections').delete().eq('id', id); setInspections(inspections.filter(q => q.id !== id)); }} onGEUpdate={async (ge) => { await supabase.from('gate_entries').update(ge).eq('id', ge.id); setGateEntries(gateEntries.map(g => g.id === ge.id ? ge : g)); }} />) : <Navigate to="/" />} />
          <Route path="/grn" element={hasPermission(PermissionResource.GRN, PermissionAction.VIEW) ? (<GRNPage grns={grns} inspections={inspections} orders={orders} gateEntries={gateEntries} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (grn, post) => { await supabase.from('grns').insert(grn); setGrns([...grns, grn]); if (post) handleGRNPost(grn); }} onUpdate={async (upd, post) => { await supabase.from('grns').update(upd).eq('id', upd.id); setGrns(grns.map(g => g.id === upd.id ? upd : g)); if (post) handleGRNPost(upd); }} onDelete={async (id) => { await supabase.from('grns').delete().eq('id', id); setGrns(grns.filter(g => g.id !== id)); }} />) : <Navigate to="/" />} />
          <Route path="/inventory" element={hasPermission(PermissionResource.INVENTORY, PermissionAction.VIEW) ? (<InventoryPage inventory={inventory} issues={issues} transactions={transactions} currentUser={currentUser!} users={users} hasPermission={hasPermission} onIssue={async (issue) => { await supabase.from('material_issues').insert(issue); setIssues([...issues, issue]); }} />) : <Navigate to="/" />} />
          <Route path="/production" element={hasPermission(PermissionResource.PRODUCTION_ORDER, PermissionAction.VIEW) ? (<ProductionOrdersPage orders={productionOrders} inventory={inventory} materials={materials} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (o) => { await supabase.from('production_orders').insert(o); setProductionOrders([...productionOrders, o]); }} onUpdate={async (upd) => { await supabase.from('production_orders').update(upd).eq('id', upd.id); setProductionOrders(productionOrders.map(o => o.id === upd.id ? upd : o)); }} />) : <Navigate to="/" />} />
          <Route path="/sales-orders" element={hasPermission(PermissionResource.SALES_ORDER, PermissionAction.VIEW) ? (<SalesOrdersPage orders={salesOrders} customers={customers} inventory={inventory} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (so) => { await supabase.from('sales_orders').insert(so); setSalesOrders([...salesOrders, so]); }} onUpdate={async (upd) => { await supabase.from('sales_orders').update(upd).eq('id', upd.id); setSalesOrders(salesOrders.map(o => o.id === upd.id ? upd : o)); }} onDelete={async (id) => { await supabase.from('sales_orders').delete().eq('id', id); setSalesOrders(salesOrders.filter(o => o.id !== id)); }} />) : <Navigate to="/" />} />
          <Route path="/dispatch" element={hasPermission(PermissionResource.DISPATCH, PermissionAction.VIEW) ? (<DispatchNotePage dispatches={dispatches} salesOrders={salesOrders} inventory={inventory} customers={customers} currentUser={currentUser!} hasPermission={hasPermission} onAdd={async (dn) => { await supabase.from('dispatch_notes').insert(dn); setDispatches([...dispatches, dn]); }} onDelete={async (id) => { await supabase.from('dispatch_notes').delete().eq('id', id); setDispatches(dispatches.filter(d => d.id !== id)); }} />) : <Navigate to="/" />} />
          <Route path="/reports" element={hasPermission(PermissionResource.REPORT, PermissionAction.VIEW) ? (<ReportsPage materials={materials} inventory={inventory} transactions={transactions} orders={orders} grns={grns} inspections={inspections} vendors={vendors} productionOrders={productionOrders} salesOrders={salesOrders} dispatches={dispatches} currentUser={currentUser!} hasPermission={hasPermission} />) : <Navigate to="/" />} />
          <Route path="/materials" element={hasPermission(PermissionResource.MASTER_DATA, PermissionAction.VIEW) ? (<MaterialMaster materials={materials} uoms={uoms} onAdd={async (m) => { await supabase.from('materials').insert(m); setMaterials([...materials, m]); }} onUpdate={async (upd) => { await supabase.from('materials').update(upd).eq('id', upd.id); setMaterials(materials.map(m => m.id === upd.id ? upd : m)); }} onDelete={async (id) => { await supabase.from('materials').delete().eq('id', id); setMaterials(materials.filter(m => m.id !== id)); }} canEdit={hasPermission(PermissionResource.MASTER_DATA, PermissionAction.EDIT)} />) : <Navigate to="/" />} />
          <Route path="/vendors" element={hasPermission(PermissionResource.VENDOR, PermissionAction.VIEW) ? (<VendorMaster vendors={vendors} materials={materials} onAdd={async (v) => { await supabase.from('vendors').insert(v); setVendors([...vendors, v]); }} onUpdate={async (upd) => { await supabase.from('vendors').update(upd).eq('id', upd.id); setVendors(vendors.map(v => v.id === upd.id ? upd : v)); }} onDelete={async (id) => { await supabase.from('vendors').delete().eq('id', id); setVendors(vendors.filter(v => v.id !== id)); }} canEdit={hasPermission(PermissionResource.VENDOR, PermissionAction.EDIT)} />) : <Navigate to="/" />} />
          <Route path="/customers" element={hasPermission(PermissionResource.CUSTOMER, PermissionAction.VIEW) ? (<CustomerMaster customers={customers} onAdd={async (c) => { await supabase.from('customers').insert(c); setCustomers([...customers, c]); }} onUpdate={async (upd) => { await supabase.from('customers').update(upd).eq('id', upd.id); setCustomers(customers.map(c => c.id === upd.id ? upd : c)); }} onDelete={async (id) => { await supabase.from('customers').delete().eq('id', id); setCustomers(customers.filter(c => c.id !== id)); }} canEdit={hasPermission(PermissionResource.CUSTOMER, PermissionAction.EDIT)} />) : <Navigate to="/" />} />
          <Route path="/users" element={hasPermission(PermissionResource.USER, PermissionAction.VIEW) ? (<UserMaster users={users} onAdd={async (u) => { await supabase.from('users').insert(u); setUsers([...users, u]); }} onUpdate={async (upd) => { await supabase.from('users').update(upd).eq('id', upd.id); setUsers(users.map(u => u.id === upd.id ? upd : u)); if (currentUser?.id === upd.id) setCurrentUser(upd); }} onDelete={async (id) => { await supabase.from('users').delete().eq('id', id); setUsers(users.filter(u => u.id !== id)); }} />) : <Navigate to="/" />} />
          <Route path="/uoms" element={hasPermission(PermissionResource.MASTER_DATA, PermissionAction.VIEW) ? (<UOMMaster uoms={uoms} conversions={conversions} onAddUOM={async (u) => { await supabase.from('uoms').insert(u); setUOMS([...uoms, u]); }} onUpdateUOM={async (u) => { await supabase.from('uoms').update(u).eq('id', u.id); setUOMS(uoms.map(item => item.id === u.id ? u : item)); }} onDeleteUOM={async (id) => { await supabase.from('uoms').delete().eq('id', id); setUOMS(uoms.filter(u => u.id !== id)); }} onAddConversion={async (c) => { await supabase.from('uom_conversions').insert(c); setConversions([...conversions, c]); }} onDeleteConversion={async (id) => { await supabase.from('uom_conversions').delete().eq('id', id); setConversions(conversions.filter(c => c.id !== id)); }} canEdit={hasPermission(PermissionResource.MASTER_DATA, PermissionAction.EDIT)} />) : <Navigate to="/" />} />
          <Route path="/hsn" element={hasPermission(PermissionResource.MASTER_DATA, PermissionAction.VIEW) ? (<HSNMaster canEdit={hasPermission(PermissionResource.MASTER_DATA, PermissionAction.EDIT)} />) : <Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
