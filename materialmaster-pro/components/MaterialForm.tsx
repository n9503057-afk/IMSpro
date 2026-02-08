
import React, { useState, useEffect } from 'react';
import { Material, Category, MaterialType, Status, UOMDefinition } from '../types';
import { CATEGORIES, MATERIAL_TYPES, STATUSES } from '../constants';
import { getMaterialClassification } from '../services/geminiService';

interface Props {
  initialData?: Material;
  uoms: UOMDefinition[];
  existingCodes: string[];
  onSave: (material: Material) => void;
  onCancel: () => void;
}

const MaterialForm: React.FC<Props> = ({ initialData, uoms, existingCodes, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Material>>(
    initialData || {
      status: Status.ACTIVE,
      category: Category.RAW_MATERIAL,
      uomId: uoms[0]?.id || '',
      type: MaterialType.RECYCLED_RUBBER,
      reorderLevel: 0,
      minStock: 0,
      maxStock: 0,
    }
  );

  const [isAIThinking, setIsAIThinking] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    // Strict Alphanumeric: letters and numbers only, no spaces or symbols
    const alphanumericRegex = /^[a-zA-Z0-9]+$/;

    if (!formData.code) {
      newErrors.code = "Material Code is required (Manual entry)";
    } else if (!alphanumericRegex.test(formData.code)) {
      newErrors.code = "Code must be strictly Alphanumeric (A-Z, 0-9)";
    } else if (!initialData && existingCodes.some(code => code.toLowerCase() === formData.code?.toLowerCase())) {
      newErrors.code = "Code already exists in Master Data";
    }
    
    if (!formData.name) newErrors.name = "Material Name is required";
    if (!formData.hsnCode) newErrors.hsnCode = "HSN Code is required";
    
    if ((formData.minStock || 0) > (formData.maxStock || 0)) {
        newErrors.stock = "Min stock cannot exceed Max stock";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAISuggest = async () => {
    if (!formData.name) {
      alert("Please enter a material name first");
      return;
    }
    setIsAIThinking(true);
    const suggestion = await getMaterialClassification(formData.name, "");
    setIsAIThinking(false);

    if (suggestion) {
      setFormData(prev => ({
        ...prev,
        hsnCode: suggestion.hsnCode,
        category: suggestion.category,
        type: suggestion.type,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData,
        id: initialData?.id || crypto.randomUUID(),
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Material);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-200 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
            {initialData ? 'Modify Material' : 'Register New Material'}
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Manual Master Entry Module</p>
        </div>
        <button
          type="button"
          onClick={handleAISuggest}
          disabled={isAIThinking}
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-indigo-50 text-indigo-600 px-6 py-3 rounded-2xl hover:bg-indigo-100 transition-all border border-indigo-100 disabled:opacity-50"
        >
          {isAIThinking ? (
            <span className="animate-pulse">AI Classifier Running...</span>
          ) : (
            <>✨ Smart Auto-Fill</>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest flex justify-between">
              Material Code (Unique Alphanumeric)
              <span className="text-blue-500 italic">Required*</span>
            </label>
            <input
              type="text"
              value={formData.code || ''}
              onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              disabled={!!initialData}
              className={`w-full p-4 border rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono font-bold text-lg ${errors.code ? 'border-rose-500 bg-rose-50' : 'border-slate-200 bg-slate-50 focus:bg-white'}`}
              placeholder="e.g. RM4004"
            />
            {errors.code && <p className="text-rose-500 text-[10px] font-bold mt-2 uppercase tracking-tighter">{errors.code}</p>}
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Material Full Name</label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className={`w-full p-4 border rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold ${errors.name ? 'border-rose-500 bg-rose-50' : 'border-slate-200 bg-slate-50 focus:bg-white'}`}
              placeholder="Enter specific name..."
            />
            {errors.name && <p className="text-rose-500 text-[10px] font-bold mt-2 uppercase tracking-tighter">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">HSN Code</label>
              <input
                type="text"
                value={formData.hsnCode || ''}
                onChange={e => setFormData({ ...formData, hsnCode: e.target.value })}
                className="w-full p-4 border border-slate-200 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                placeholder="8 Digits"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Status</label>
              <select
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value as Status })}
                className="w-full p-4 border border-slate-200 bg-slate-50 rounded-2xl outline-none font-black text-xs uppercase"
              >
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Category</label>
            <select
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
              className="w-full p-4 border border-slate-200 bg-slate-50 rounded-2xl outline-none font-black text-xs uppercase"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Material Type</label>
            <select
              value={formData.type}
              onChange={e => setFormData({ ...formData, type: e.target.value as MaterialType })}
              className="w-full p-4 border border-slate-200 bg-slate-50 rounded-2xl outline-none font-black text-xs uppercase"
            >
              {MATERIAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Standard UOM</label>
            <select
              value={formData.uomId}
              onChange={e => setFormData({ ...formData, uomId: e.target.value })}
              className="w-full p-4 border border-slate-200 bg-slate-50 rounded-2xl outline-none font-black text-xs uppercase"
            >
              {uoms.map(u => <option key={u.id} value={u.id}>{u.symbol} ({u.name})</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="pt-8 mt-4 border-t border-slate-100">
        <h3 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">Inventory Control Limits</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-200">
            <label className="block text-[9px] font-black text-slate-400 uppercase mb-2">Min Stock</label>
            <input
              type="number"
              step="any"
              value={formData.minStock ?? 0}
              onChange={e => setFormData({ ...formData, minStock: Number(e.target.value) })}
              className="w-full bg-transparent font-black text-2xl outline-none text-slate-600"
            />
          </div>
          <div className="p-5 bg-blue-50 rounded-[2rem] border border-blue-100 shadow-sm shadow-blue-50">
            <label className="block text-[9px] font-black text-blue-600 uppercase mb-2 tracking-widest">Reorder Threshold</label>
            <input
              type="number"
              step="any"
              value={formData.reorderLevel ?? 0}
              onChange={e => setFormData({ ...formData, reorderLevel: Number(e.target.value) })}
              className="w-full bg-transparent font-black text-2xl outline-none text-blue-600"
            />
          </div>
          <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-200">
            <label className="block text-[9px] font-black text-slate-400 uppercase mb-2">Max Stock</label>
            <input
              type="number"
              step="any"
              value={formData.maxStock ?? 0}
              onChange={e => setFormData({ ...formData, maxStock: Number(e.target.value) })}
              className="w-full bg-transparent font-black text-2xl outline-none text-slate-600"
            />
          </div>
        </div>
        {errors.stock && <p className="text-rose-500 text-[10px] font-bold mt-4 uppercase tracking-tighter">{errors.stock}</p>}
      </div>

      <div className="flex justify-end gap-4 pt-10">
        <button
          type="button"
          onClick={onCancel}
          className="px-10 py-4 rounded-2xl text-slate-400 font-black hover:bg-slate-50 transition-all uppercase text-[10px] tracking-widest"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-16 py-4 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all shadow-2xl shadow-blue-200 font-black uppercase text-[10px] tracking-widest transform hover:-translate-y-1"
        >
          {initialData ? 'Update Master' : 'Add to Catalog'}
        </button>
      </div>
    </form>
  );
};

export default MaterialForm;
