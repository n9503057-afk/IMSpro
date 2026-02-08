
import React, { useState, useEffect } from 'react';
import { ProductionOrder, ProductionStatus, InventoryItem, Material, Category } from '../types';

interface Props {
  inventory: InventoryItem[];
  allMaterials: Material[];
  nextOrderNumber: string;
  onSave: (order: ProductionOrder) => void;
  onCancel: () => void;
}

const ProductionOrderForm: React.FC<Props> = ({ inventory, allMaterials, nextOrderNumber, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<ProductionOrder>>({
    productionOrderNumber: nextOrderNumber,
    productionDate: new Date().toISOString().split('T')[0],
    status: ProductionStatus.IN_PROGRESS,
    inputQty: 0,
    outputQtyProduced: 0,
    wastageQty: 0,
    yieldPercent: 0,
    batchNumber: `BAT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  });

  const [error, setError] = useState<string | null>(null);

  // Filter materials for selection
  const rawMaterials = inventory.filter(i => i.closingStock > 0);
  const finishedGoods = allMaterials.filter(m => m.category === Category.FINISHED_GOODS);

  // Auto-calculate yield and wastage
  useEffect(() => {
    const input = formData.inputQty || 0;
    const output = formData.outputQtyProduced || 0;
    
    if (input > 0) {
      const yieldPct = (output / input) * 100;
      const wastage = Math.max(0, input - output);
      setFormData(prev => ({ 
        ...prev, 
        yieldPercent: Number(yieldPct.toFixed(2)), 
        wastageQty: Number(wastage.toFixed(2)) 
      }));
    } else {
      setFormData(prev => ({ ...prev, yieldPercent: 0, wastageQty: 0 }));
    }
  }, [formData.inputQty, formData.outputQtyProduced]);

  const handleSubmit = (e: React.FormEvent, complete: boolean) => {
    e.preventDefault();
    
    if (!formData.inputMaterialId || !formData.outputMaterialId || (formData.inputQty || 0) <= 0) {
      setError("Please select materials and provide valid quantities.");
      return;
    }

    const inputStock = rawMaterials.find(rm => rm.materialId === formData.inputMaterialId)?.closingStock || 0;
    if ((formData.inputQty || 0) > inputStock) {
      setError(`Insufficient stock for input material! Available: ${inputStock}`);
      return;
    }

    const inputMat = allMaterials.find(m => m.id === formData.inputMaterialId);
    const outputMat = allMaterials.find(m => m.id === formData.outputMaterialId);

    onSave({
      ...formData,
      id: crypto.randomUUID(),
      inputMaterialCode: inputMat?.code || '',
      inputMaterialName: inputMat?.name || '',
      inputUom: inputMat?.uomId || '',
      outputMaterialCode: outputMat?.code || '',
      outputMaterialName: outputMat?.name || '',
      outputUom: outputMat?.uomId || '',
      status: complete ? ProductionStatus.COMPLETED : ProductionStatus.IN_PROGRESS,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as ProductionOrder);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
      <header className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">New Production Order</h2>
          <p className="text-xs text-indigo-600 font-bold tracking-widest mt-1 uppercase">Order: {formData.productionOrderNumber}</p>
        </div>
        <div className="text-right">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Plan Date</label>
          <input 
            type="date" 
            value={formData.productionDate} 
            onChange={e => setFormData({...formData, productionDate: e.target.value})}
            className="text-sm font-bold bg-transparent outline-none focus:text-indigo-600 text-right"
          />
        </div>
      </header>

      <form className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Input Side */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-6 h-6 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-[10px]">IN</span>
              Raw Material Input
            </h3>
            <div className="bg-rose-50/50 p-6 rounded-3xl border border-rose-100 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-rose-400 uppercase mb-2">Select Scrap Material</label>
                <select 
                  value={formData.inputMaterialId || ''}
                  onChange={e => setFormData({ ...formData, inputMaterialId: e.target.value })}
                  className="w-full p-3 bg-white border border-rose-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500 font-bold text-sm"
                >
                  <option value="">Choose Raw Material...</option>
                  {rawMaterials.map(rm => (
                    <option key={rm.materialId} value={rm.materialId}>{rm.materialCode} - {rm.materialName} (Stock: {rm.closingStock})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-rose-400 uppercase mb-2">Qty to Consume</label>
                <input 
                  type="number"
                  value={formData.inputQty}
                  onChange={e => setFormData({ ...formData, inputQty: Number(e.target.value) })}
                  className="w-full p-3 bg-white border border-rose-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500 font-black text-xl"
                />
              </div>
            </div>
          </div>

          {/* Output Side */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-[10px]">OUT</span>
              Finished Good Output
            </h3>
            <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-emerald-400 uppercase mb-2">Select Output Product (Mesh)</label>
                <select 
                  value={formData.outputMaterialId || ''}
                  onChange={e => setFormData({ ...formData, outputMaterialId: e.target.value })}
                  className="w-full p-3 bg-white border border-emerald-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm"
                >
                  <option value="">Choose Finished Good...</option>
                  {finishedGoods.map(fg => (
                    <option key={fg.id} value={fg.id}>{fg.code} - {fg.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-[10px] font-black text-emerald-400 uppercase mb-2">Qty Produced</label>
                   <input 
                    type="number"
                    value={formData.outputQtyProduced}
                    onChange={e => setFormData({ ...formData, outputQtyProduced: Number(e.target.value) })}
                    className="w-full p-3 bg-white border border-emerald-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-black text-xl"
                  />
                </div>
                <div>
                   <label className="block text-[10px] font-black text-emerald-400 uppercase mb-2">Batch / Lot #</label>
                   <input 
                    type="text"
                    value={formData.batchNumber}
                    onChange={e => setFormData({ ...formData, batchNumber: e.target.value.toUpperCase() })}
                    className="w-full p-3 bg-white border border-emerald-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Yield Analytics Preview */}
        <div className="bg-slate-900 text-white p-8 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-8 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-10 text-8xl font-black">YIELD</div>
           <div className="relative z-10">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expected Yield</p>
              <p className="text-4xl font-black mt-1 text-indigo-400">{formData.yieldPercent}%</p>
           </div>
           <div className="relative z-10 border-l border-slate-800 pl-8">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Calculated Wastage</p>
              <p className="text-4xl font-black mt-1 text-rose-400">{formData.wastageQty} <span className="text-xs font-normal">Units</span></p>
           </div>
           <div className="relative z-10 flex items-center justify-center">
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${formData.yieldPercent}%` }}></div>
              </div>
           </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl border border-rose-200 text-sm font-bold flex items-center gap-3 animate-bounce">
            <span>⚠️</span> {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-8 py-3.5 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all font-bold"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, false)}
            className="px-8 py-3.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-2xl hover:bg-slate-200 transition-all font-bold uppercase text-[10px] tracking-widest"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            className="px-12 py-3.5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 font-black tracking-widest uppercase text-xs"
          >
            Post Production
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductionOrderForm;
