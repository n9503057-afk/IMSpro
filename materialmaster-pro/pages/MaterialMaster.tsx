
import React, { useState } from 'react';
import { Material, Category, MaterialType, Status, UOMDefinition } from '../types';
import MaterialForm from '../components/MaterialForm';

interface Props {
  materials: Material[];
  uoms: UOMDefinition[];
  onAdd: (m: Material) => void;
  onUpdate: (m: Material) => void;
  onDelete: (id: string) => void;
  canEdit: boolean;
}

const MaterialMaster: React.FC<Props> = ({ materials, uoms, onAdd, onUpdate, onDelete, canEdit }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | undefined>();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                         m.code.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'all' || m.category === filterCategory;
    const matchesType = filterType === 'all' || m.type === filterType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const handleEdit = (m: Material) => {
    if (!canEdit) return;
    setEditingMaterial(m);
    setShowForm(true);
  };

  const handleSave = (m: Material) => {
    if (editingMaterial) {
      onUpdate(m);
    } else {
      onAdd(m);
    }
    setShowForm(false);
    setEditingMaterial(undefined);
  };

  const getUOMSymbol = (uomId: string) => {
    return uoms.find(u => u.id === uomId)?.symbol || uomId;
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Material Master</h1>
          <p className="text-slate-500 mt-1">Manage core material data and classifications.</p>
        </div>
        {!showForm && canEdit && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2 w-fit"
          >
            <span className="text-xl">+</span> Add New Material
          </button>
        )}
      </header>

      {showForm ? (
        <MaterialForm
          initialData={editingMaterial}
          uoms={uoms}
          existingCodes={materials.map(m => m.code)}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingMaterial(undefined);
          }}
        />
      ) : (
        <>
          {/* Filters */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[240px]">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Name or Material Code..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
                <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Category</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Type</label>
              <select
                className="bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
              >
                <option value="all">All Types</option>
                {Object.values(MaterialType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Code</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Material Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Category</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">HSN</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">UOM</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMaterials.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                        No materials found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredMaterials.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4 font-mono text-sm text-blue-600">{m.code}</td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900">{m.name}</div>
                          <div className="text-xs text-slate-500">{m.type}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{m.category}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{m.hsnCode}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{getUOMSymbol(m.uomId)}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            m.status === Status.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {m.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {canEdit && (
                            <>
                              <button
                                onClick={() => handleEdit(m)}
                                className="text-slate-400 hover:text-blue-600 transition-colors p-1"
                                title="Edit"
                              >
                                ✏️
                              </button>
                              <button
                                onClick={() => { if(confirm('Delete this material?')) onDelete(m.id) }}
                                className="text-slate-400 hover:text-red-600 transition-colors p-1"
                                title="Delete"
                              >
                                🗑️
                              </button>
                            </>
                          )}
                          {!canEdit && <span className="text-slate-300 text-xs italic">Read Only</span>}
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

export default MaterialMaster;
