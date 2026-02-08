
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, PermissionResource, PermissionAction } from '../types';

interface Props {
  children: React.ReactNode;
  currentUser: User | null;
  allUsers: User[];
  onUserSwitch: (u: User) => void;
  hasPermission: (res: PermissionResource, act: PermissionAction) => boolean;
  onLogout: () => void;
}

const Layout: React.FC<Props> = ({ children, currentUser, allUsers, onUserSwitch, hasPermission, onLogout }) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊', resource: PermissionResource.REPORT },
    { path: '/requisitions', label: 'Purchase Requisitions', icon: '📝', resource: PermissionResource.REQUISITION },
    { path: '/orders', label: 'Purchase Orders', icon: '🛒', resource: PermissionResource.PO },
    { path: '/gate-entries', label: 'Gate Entry', icon: '🚧', resource: PermissionResource.GATE_ENTRY },
    { path: '/quality', label: 'Quality Control', icon: '🔬', resource: PermissionResource.INSPECTION },
    { path: '/grn', label: 'Good Receipt Note', icon: '📦', resource: PermissionResource.GRN },
    { path: '/production', label: 'Production Orders', icon: '🏗️', resource: PermissionResource.PRODUCTION_ORDER },
    { path: '/inventory', label: 'Stock & Inventory', icon: '⚖️', resource: PermissionResource.INVENTORY },
    { path: '/sales-orders', label: 'Sales Orders', icon: '💰', resource: PermissionResource.SALES_ORDER },
    { path: '/dispatch', label: 'Dispatch/Delivery', icon: '🚚', resource: PermissionResource.DISPATCH },
    { path: '/reports', label: 'Reports', icon: '📈', resource: PermissionResource.REPORT },
    { path: '/materials', label: 'Material Master', icon: '📦', resource: PermissionResource.MASTER_DATA },
    { path: '/vendors', label: 'Vendor Master', icon: '🏢', resource: PermissionResource.VENDOR },
    { path: '/customers', label: 'Customer Master', icon: '👥', resource: PermissionResource.CUSTOMER },
    { path: '/users', label: 'User Management', icon: '👤', resource: PermissionResource.USER },
    { path: '/uoms', label: 'UOM Master', icon: '📏', resource: PermissionResource.MASTER_DATA },
    { path: '/hsn', label: 'HSN Master', icon: '📑', resource: PermissionResource.MASTER_DATA },
  ];

  const filteredNavItems = navItems.filter(item => 
    item.resource === PermissionResource.REPORT || hasPermission(item.resource, PermissionAction.VIEW)
  );

  const handleLogoutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowLogoutModal(true);
  };

  const handleFinalLogout = () => {
    setShowLogoutModal(false);
    onLogout();
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row print:bg-white overflow-hidden bg-slate-50">
      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowLogoutModal(false)}></div>
           <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-sm p-10 relative z-10 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
              <div className="text-center space-y-4">
                 <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto">
                    <span className="text-4xl">👋</span>
                 </div>
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Security Sign Out</h3>
                 <p className="text-sm text-slate-500 font-medium">Are you sure you want to terminate your current session? All unsaved work will be lost.</p>
              </div>
              <div className="mt-8 flex flex-col gap-3">
                 <button 
                   onClick={handleFinalLogout}
                   className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-rose-700 transition-all shadow-xl shadow-rose-200"
                 >
                   Confirm Logout
                 </button>
                 <button 
                   onClick={() => setShowLogoutModal(false)}
                   className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all"
                 >
                   Stay Logged In
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Sidebar */}
      <nav className={`${isCollapsed ? 'w-full md:w-20' : 'w-full md:w-72'} bg-slate-900 text-white flex flex-col print:hidden transition-all duration-300 ease-in-out relative border-r border-slate-800 z-50 shadow-2xl`}>
        
        {/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-10 bg-blue-600 text-white w-8 h-8 rounded-full hidden md:flex items-center justify-center shadow-xl hover:bg-blue-700 transition-all z-50 border-4 border-slate-900"
        >
          {isCollapsed ? '→' : '←'}
        </button>

        {/* Brand Section */}
        <div className={`p-8 border-b border-slate-800 flex items-center transition-all ${isCollapsed ? 'justify-center' : 'gap-4'}`}>
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-xl font-black italic">IM</span>
          </div>
          {!isCollapsed && (
            <div className="animate-in fade-in slide-in-from-left-2 duration-500">
              <h2 className="text-lg font-black tracking-tighter leading-none">ENTERPRISE <span className="text-blue-500">PRO</span></h2>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Resource Management</p>
            </div>
          )}
        </div>
        
        {/* Navigation */}
        <ul className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {filteredNavItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                title={isCollapsed ? item.label : ''}
                className={`flex items-center gap-4 p-3.5 rounded-2xl transition-all ${
                  location.pathname === item.path
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/50 scale-[1.02]'
                    : 'hover:bg-slate-800 text-slate-400 hover:text-white'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                <span className="text-xl shrink-0">{item.icon}</span>
                {!isCollapsed && <span className="text-sm font-bold whitespace-nowrap overflow-hidden">{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>
        
        {/* Sidebar Footer Area */}
        <div className="mt-auto bg-slate-950/40 border-t border-slate-800">
          <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'}`}>
             <div className="w-10 h-10 min-w-[40px] rounded-xl bg-slate-800 flex items-center justify-center text-sm font-black text-blue-400 border border-slate-700">
               {currentUser?.name.charAt(0).toUpperCase()}
             </div>
             {!isCollapsed && (
               <div className="overflow-hidden flex-1 animate-in slide-in-from-bottom-2 duration-300">
                 <div className="text-[13px] font-black truncate text-slate-100">{currentUser?.name}</div>
                 <div className="text-[10px] text-slate-500 truncate uppercase font-black tracking-widest">{currentUser?.role}</div>
               </div>
             )}
          </div>

          {/* Professional Logout Button in Sidebar */}
          <button 
            type="button"
            onClick={handleLogoutClick}
            className={`w-full flex items-center gap-4 p-5 transition-all hover:bg-rose-500/10 group ${isCollapsed ? 'justify-center' : ''}`}
            title="Terminate Session"
          >
            <div className="flex items-center justify-center text-rose-500 transition-transform group-hover:scale-110">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
              </svg>
            </div>
            {!isCollapsed && (
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-rose-500 group-hover:text-rose-400">Security Logout</span>
            )}
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between print:hidden shadow-sm">
          <div className="flex items-center gap-3">
             <span className="md:hidden font-black tracking-tighter text-xl text-slate-900">IMS <span className="text-blue-600">PRO</span></span>
             <div className="hidden md:flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
               <span className="bg-slate-100 px-2 py-1 rounded text-slate-500">System Ready</span>
               <span className="opacity-30">•</span>
               <span>Admin Portal Active</span>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Admin Quick Switch (Demo) */}
             <select 
                value={currentUser?.id || ''} 
                onChange={e => {
                  const u = allUsers.find(user => user.id === e.target.value);
                  if (u) onUserSwitch(u);
                }}
                className="hidden lg:block bg-slate-50 border border-slate-200 text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                {allUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>

             {/* Top Bar Quick Logout */}
             <button 
                onClick={handleLogoutClick}
                className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl hover:bg-rose-100 transition-all font-black text-[10px] uppercase tracking-widest"
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                </svg>
                <span className="hidden sm:inline">Logout</span>
             </button>
          </div>
        </header>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto print:overflow-visible custom-scrollbar">
          <div className="max-w-7xl mx-auto p-6 md:p-12 animate-in fade-in slide-in-from-bottom-2 duration-700">
            {children}
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.02); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        nav .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; }
        nav .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
      `}</style>
    </div>
  );
};

export default Layout;
