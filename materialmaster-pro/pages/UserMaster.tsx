
import React, { useState } from 'react';
import { User, UserStatus, Department } from '../types';
import UserForm from '../components/UserForm';
import PermissionMatrix from '../components/PermissionMatrix';

interface Props {
  users: User[];
  onAdd: (u: User) => void;
  onUpdate: (u: User) => void;
  onDelete: (id: string) => void;
}

const UserMaster: React.FC<Props> = ({ users, onAdd, onUpdate, onDelete }) => {
  const [activeTab, setActiveTab] = useState<'directory' | 'matrix'>('directory');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | undefined>();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('all');

  const filtered = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                         u.userId.toLowerCase().includes(search.toLowerCase()) ||
                         u.email.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'all' || u.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const handleEdit = (u: User) => {
    setEditingUser(u);
    setShowForm(true);
  };

  const handleSave = (u: User) => {
    if (editingUser) onUpdate(u);
    else onAdd(u);
    setShowForm(false);
    setEditingUser(undefined);
  };

  const getManagerName = (managerId?: string) => {
    if (!managerId) return '-';
    return users.find(u => u.id === managerId)?.name || 'Unknown';
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
          <p className="text-slate-500 mt-1">Control system access, roles, and organizational reporting hierarchy.</p>
        </div>
        {!showForm && activeTab === 'directory' && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2 w-fit"
          >
            <span className="text-xl">+</span> Add New User
          </button>
        )}
      </header>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => { setActiveTab('directory'); setShowForm(false); }}
          className={`px-6 py-3 text-sm font-bold transition-colors ${
            activeTab === 'directory' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Staff Directory
        </button>
        <button
          onClick={() => { setActiveTab('matrix'); setShowForm(false); }}
          className={`px-6 py-3 text-sm font-bold transition-colors ${
            activeTab === 'matrix' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Access Matrix
        </button>
      </div>

      {showForm ? (
        <UserForm
          initialData={editingUser}
          users={users}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingUser(undefined);
          }}
        />
      ) : activeTab === 'matrix' ? (
        <PermissionMatrix />
      ) : (
        <>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[300px]">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Search Staff</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Name, ID or Email..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <span className="absolute left-3 top-2.5">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Filter Dept</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={deptFilter}
                onChange={e => setDeptFilter(e.target.value)}
              >
                <option value="all">All Departments</option>
                {Object.values(Department).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">User Profile</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Department / Role</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Reporting To</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200">
                              {u.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{u.name}</div>
                              <div className="text-[10px] font-mono text-blue-600 uppercase">ID: {u.userId}</div>
                              <div className="text-[10px] text-slate-400">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-slate-700">{u.department}</div>
                          <div className="text-xs text-slate-500">{u.role}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {getManagerName(u.reportingToId)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            u.status === UserStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleEdit(u)}
                            className="text-slate-400 hover:text-blue-600 p-1"
                            title="Edit User"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => { if(confirm('Are you sure? User might lose access.')) onDelete(u.id) }}
                            className="text-slate-400 hover:text-red-600 p-1"
                            title="Delete User"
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

export default UserMaster;
