
import React, { useState } from 'react';
import { UOMDefinition, UOMConversion } from '../types';

interface Props {
  uoms: UOMDefinition[];
  conversions: UOMConversion[];
  onAddUOM: (u: UOMDefinition) => void;
  onUpdateUOM: (u: UOMDefinition) => void;
  onDeleteUOM: (id: string) => void;
  onAddConversion: (c: UOMConversion) => void;
  onDeleteConversion: (id: string) => void;
  // Added canEdit property to Props interface
  canEdit: boolean;
}

const UOMMaster: React.FC<Props> = ({ 
  uoms, 
  conversions, 
  onAddUOM, 
  onUpdateUOM, 
  onDeleteUOM,
  onAddConversion,
  onDeleteConversion,
  canEdit
}) => {
  const [newUOM, setNewUOM] = useState<Partial<UOMDefinition>>({ precision: 2 });
  const [newConv, setNewConv] = useState<Partial<UOMConversion>>({ factor: 1 });

  const handleAddUOM = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUOM.name && newUOM.symbol) {
      onAddUOM({
        ...newUOM,
        id: `uom-${Date.now()}`,
      } as UOMDefinition);
      setNewUOM({ name: '', symbol: '', precision: 2 });
    }
  };

  const handleAddConv = (e: React.FormEvent) => {
    e.preventDefault();
    if (newConv.fromUomId && newConv.toUomId && newConv.factor) {
      onAddConversion({
        ...newConv,
        id: `conv-${Date.now()}`,
      } as UOMConversion);
      setNewConv({ factor: 1 });
    }
  };

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">UOM Master</h1>
        <p className="text-slate-500 mt-1">Configure Units of Measurement and global conversion factors.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* UOM Definitions */}
        <div className="space-y-6">
          {/* Only show "Add UOM Definition" form if user has edit permission */}
          {canEdit && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold mb-4">Add UOM Definition</h3>
              <form onSubmit={handleAddUOM} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Name</label>
                  <input 
                    type="text" 
                    value={newUOM.name || ''} 
                    onChange={e => setNewUOM({...newUOM, name: e.target.value})}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="e.g. Kilograms"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Symbol</label>
                  <input 
                    type="text" 
                    value={newUOM.symbol || ''} 
                    onChange={e => setNewUOM({...newUOM, symbol: e.target.value})}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="KG"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Precision (Decimals)</label>
                  <input 
                    type="number" min="0" max="4"
                    value={newUOM.precision || 0} 
                    onChange={e => setNewUOM({...newUOM, precision: Number(e.target.value)})}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button type="submit" className="col-span-2 bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors">
                  Add Definition
                </button>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Symbol</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Precision</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uoms.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-bold text-slate-900">{u.symbol}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{u.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{u.precision} decimals</td>
                    <td className="px-6 py-4 text-right">
                      {/* Only show delete button if user has edit permission */}
                      {canEdit ? (
                        <button onClick={() => onDeleteUOM(u.id)} className="text-red-400 hover:text-red-600">🗑️</button>
                      ) : (
                        <span className="text-slate-300 text-xs italic">Read Only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Conversion Rules */}
        <div className="space-y-6">
          {/* Only show "Add Conversion Rule" form if user has edit permission */}
          {canEdit && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold mb-4">Add Conversion Rule</h3>
              <form onSubmit={handleAddConv} className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">From Unit (1)</label>
                    <select 
                      value={newConv.fromUomId || ''} 
                      onChange={e => setNewConv({...newConv, fromUomId: e.target.value})}
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none"
                    >
                      <option value="">Select Unit</option>
                      {uoms.map(u => <option key={u.id} value={u.id}>{u.symbol} - {u.name}</option>)}
                    </select>
                  </div>
                  <div className="pt-5 text-xl">=</div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Factor</label>
                    <input 
                      type="number" step="any"
                      value={newConv.factor || ''} 
                      onChange={e => setNewConv({...newConv, factor: Number(e.target.value)})}
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">To Unit</label>
                    <select 
                      value={newConv.toUomId || ''} 
                      onChange={e => setNewConv({...newConv, toUomId: e.target.value})}
                      className="w-full p-2 border border-slate-200 rounded-lg outline-none"
                    >
                      <option value="">Select Unit</option>
                      {uoms.map(u => <option key={u.id} value={u.id}>{u.symbol} - {u.name}</option>)}
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-lg font-bold hover:bg-slate-800 transition-colors">
                  Add Rule
                </button>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Conversion Rule</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {conversions.map(c => {
                  const from = uoms.find(u => u.id === c.fromUomId);
                  const to = uoms.find(u => u.id === c.toUomId);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm text-slate-900">
                        1 <span className="font-bold">{from?.symbol}</span> = <span className="font-bold text-blue-600">{c.factor}</span> <span className="font-bold">{to?.symbol}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {/* Only show delete button if user has edit permission */}
                        {canEdit ? (
                          <button onClick={() => onDeleteConversion(c.id)} className="text-red-400 hover:text-red-600">🗑️</button>
                        ) : (
                          <span className="text-slate-300 text-xs italic">Read Only</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UOMMaster;
