
import React, { useState } from 'react';
import { HSNRecord } from '../types';
import { INITIAL_HSN_CODES } from '../constants';

interface Props {
  canEdit: boolean;
}

const HSNMaster: React.FC<Props> = ({ canEdit }) => {
  const [hsnList, setHsnList] = useState<HSNRecord[]>(INITIAL_HSN_CODES);
  const [newHsn, setNewHsn] = useState<HSNRecord>({ code: '', description: '' });
  const [search, setSearch] = useState('');

  const handleAdd = () => {
    if (!newHsn.code || !newHsn.description) return;
    setHsnList([...hsnList, newHsn]);
    setNewHsn({ code: '', description: '' });
  };

  const filtered = hsnList.filter(h => 
    h.code.includes(search) || h.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">HSN Master Database</h1>
        <p className="text-slate-500 mt-1">Manage global HSN codes for tax and compliance.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Section */}
        {canEdit ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
            <h3 className="text-lg font-bold mb-4">Add New Record</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">HSN Code</label>
                <input
                  type="text"
                  value={newHsn.code}
                  onChange={e => setNewHsn({ ...newHsn, code: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="8 digit numeric"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={newHsn.description}
                  onChange={e => setNewHsn({ ...newHsn, description: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 h-24"
                  placeholder="Technical description..."
                />
              </div>
              <button
                onClick={handleAdd}
                className="w-full bg-slate-900 text-white py-2 rounded-lg hover:bg-slate-800 transition-colors font-medium"
              >
                Add to Master
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-slate-100 p-6 rounded-xl border border-slate-200 h-fit flex items-center justify-center text-slate-500 italic text-sm">
            You do not have permission to add new HSN codes.
          </div>
        )}

        {/* List Section */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Filter HSN codes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
            <span className="absolute left-3 top-2.5">🔍</span>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase w-32">HSN Code</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono text-sm text-slate-900 font-bold">{item.code}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 leading-relaxed">{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HSNMaster;
