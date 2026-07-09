import { 
  Pencil,
  Package
} from 'lucide-react';
import { useConfiguratorStore } from '@/store/configuratorStore';

export const SidebarNav: React.FC = () => {
  const {
    resetAll,
    bagType,
    setBagType,
    dimensions,
    setDimensions,
    swl,
    setSwl,
    safetyFactor,
    setSafetyFactor,
    bagWeight,
    setBagWeight,
    qtyPerPallet,
    setQtyPerPallet,
    qtyPerBale,
    setQtyPerBale,
    quickSelections,
    setQuickSelection,
  } = useConfiguratorStore();

  // Helper limits for dimensions based on unit
  const rangeLimits = {
    cm: { min: 60, max: 180, step: 1 },
    inch: { min: 24, max: 72, step: 0.5 }
  }[dimensions.unit];

  const heightLimits = {
    cm: { min: 80, max: 240, step: 1 },
    inch: { min: 32, max: 96, step: 0.5 }
  }[dimensions.unit];

  return (
    <div className="flex flex-col h-full overflow-y-auto pr-1.5 select-none space-y-4 text-slate-800">
      
      {/* BRAND HEADER INTEGRATED INTO SIDEBAR */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4 select-none">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-650 shadow-sm shadow-indigo-100/10">
          <Package size={20} className="stroke-[1.75]" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-xs tracking-widest text-slate-900 leading-none">
            FIBC BAG
          </span>
          <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest mt-1">
            Configurator
          </span>
        </div>
      </div>
      {/* 1. MAIN BAG PARAMETERS CARD (Visual match to reference image) */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
        {/* Header Title Bar */}
        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Bag Parameters
            </h3>
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold tracking-widest bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 uppercase leading-none">
              Live
            </span>
          </div>
          <button
            onClick={resetAll}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[9px] font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-wider active:scale-97"
          >
            Reset to Defaults
          </button>
        </div>

        {/* Inputs Content Area */}
        <div className="space-y-4 text-left">
          
          {/* Field 1: Type of Bag */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Type of Bag</label>
            <select
              value={bagType}
              onChange={(e) => setBagType(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 outline-none cursor-pointer hover:border-slate-300 transition-colors"
            >
              <option value="Circular">Circular</option>
              <option value="U-Panel">U-Panel</option>
              <option value="Baffle Bag">Baffle Bag</option>
            </select>
          </div>

          {/* Field 2: Dimensions Header & Unit Toggle */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Bag Dimensions</span>
              <div className="flex p-0.5 rounded bg-slate-100 border border-slate-200">
                <button
                  onClick={() => setDimensions({ unit: 'cm' })}
                  className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                    dimensions.unit === 'cm' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  cm
                </button>
                <button
                  onClick={() => setDimensions({ unit: 'inch' })}
                  className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                    dimensions.unit === 'inch' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  inch
                </button>
              </div>
            </div>

            {/* Dimension Sliders & Inputs */}
            {/* Bag Width */}
            <div className="space-y-1.5 pb-2.5 border-b border-slate-50">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                <span>Bag Width</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono">
                    {dimensions.externalWidth} {dimensions.unit}
                  </span>
                  <input
                    type="number"
                    value={dimensions.externalWidth}
                    onChange={(e) => setDimensions({ externalWidth: Number(e.target.value), internalWidth: Number(e.target.value) - 4.5 })}
                    className="w-14 text-center text-xs bg-slate-50 border border-slate-205 rounded-lg py-0.5 font-bold outline-none"
                  />
                </div>
              </div>
              <input
                type="range"
                min={rangeLimits.min}
                max={rangeLimits.max}
                step={rangeLimits.step}
                value={dimensions.externalWidth}
                onChange={(e) => setDimensions({ externalWidth: Number(e.target.value), internalWidth: Number(e.target.value) - 4.5 })}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Bag Length */}
            <div className="space-y-1.5 pb-2.5 border-b border-slate-50">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                <span>Bag Length</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono">
                    {dimensions.externalLength} {dimensions.unit}
                  </span>
                  <input
                    type="number"
                    value={dimensions.externalLength}
                    onChange={(e) => setDimensions({ externalLength: Number(e.target.value), internalLength: Number(e.target.value) - 4.5 })}
                    className="w-14 text-center text-xs bg-slate-50 border border-slate-205 rounded-lg py-0.5 font-bold outline-none"
                  />
                </div>
              </div>
              <input
                type="range"
                min={rangeLimits.min}
                max={rangeLimits.max}
                step={rangeLimits.step}
                value={dimensions.externalLength}
                onChange={(e) => setDimensions({ externalLength: Number(e.target.value), internalLength: Number(e.target.value) - 4.5 })}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Bag Height */}
            <div className="space-y-1.5 pb-1">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                <span>Bag Height</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] bg-indigo-50 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono">
                    {dimensions.externalHeight} {dimensions.unit}
                  </span>
                  <input
                    type="number"
                    value={dimensions.externalHeight}
                    onChange={(e) => setDimensions({ externalHeight: Number(e.target.value), internalHeight: Number(e.target.value) - 5 })}
                    className="w-14 text-center text-xs bg-slate-50 border border-slate-205 rounded-lg py-0.5 font-bold outline-none"
                  />
                </div>
              </div>
              <input
                type="range"
                min={heightLimits.min}
                max={heightLimits.max}
                step={heightLimits.step}
                value={dimensions.externalHeight}
                onChange={(e) => setDimensions({ externalHeight: Number(e.target.value), internalHeight: Number(e.target.value) - 5 })}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>

          {/* Field 3: SWL / SF */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">SWL (Load)</label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  value={swl}
                  onChange={(e) => setSwl(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-8 py-2 font-semibold text-slate-800 outline-none hover:border-slate-350"
                />
                <span className="absolute right-3 text-[9px] font-bold text-slate-400 font-mono">KG</span>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">SF Ratio</label>
              <select
                value={safetyFactor}
                onChange={(e) => setSafetyFactor(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 outline-none cursor-pointer hover:border-slate-300"
              >
                <option value="5:1">5:1</option>
                <option value="6:1">6:1</option>
              </select>
            </div>
          </div>

          {/* Field 4 & 5: Top & Bottom Type */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Top Profile</label>
              <select
                value={quickSelections.topType}
                onChange={(e) => setQuickSelection('topType', e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 outline-none cursor-pointer hover:border-slate-300"
              >
                <option value="Duffle Top">Duffle Top</option>
                <option value="Open Top">Open Top</option>
                <option value="Fill Spout">Fill Spout</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Bottom Profile</label>
              <select
                value={quickSelections.bottomType}
                onChange={(e) => setQuickSelection('bottomType', e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 outline-none cursor-pointer hover:border-slate-300"
              >
                <option value="Discharge Spout">Discharge Spout</option>
                <option value="Flat Bottom">Flat Bottom</option>
              </select>
            </div>
          </div>

          {/* Field 6: Printed */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Printed Options</label>
            <select
              value={quickSelections.printing}
              onChange={(e) => setQuickSelection('printing', e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 outline-none cursor-pointer hover:border-slate-300"
            >
              <option value="No Printing">No Printing</option>
              <option value="1 Color">1 Color</option>
              <option value="2 Colors">2 Colors</option>
            </select>
          </div>

          {/* Field 7: Bag Weight */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Bag Weight</label>
            <div className="relative flex items-center">
              <input
                type="number"
                step="0.01"
                value={bagWeight}
                onChange={(e) => setBagWeight(Number(e.target.value))}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-8 py-2 font-semibold text-slate-800 outline-none hover:border-slate-350"
              />
              <span className="absolute right-3 text-[9px] font-bold text-slate-400 font-mono">KG</span>
            </div>
          </div>

          {/* Field 8: Quantity per Pallet / Bales */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Qty / Pallet</label>
              <input
                type="number"
                value={qtyPerPallet}
                onChange={(e) => setQtyPerPallet(Number(e.target.value))}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 outline-none hover:border-slate-350"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Qty / Bale</label>
              <input
                type="number"
                value={qtyPerBale}
                onChange={(e) => setQtyPerBale(Number(e.target.value))}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 outline-none hover:border-slate-350"
              />
            </div>
          </div>

        </div>
      </div>

      {/* 2. COMPACT CONFIGURATION SUMMARY BLOCK */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4.5 shadow-sm space-y-3.5 text-left">
        <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-755">
          Configuration Summary
        </h3>
        
        <div className="space-y-2 text-[10px] text-slate-700 font-medium">
          <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
            <span className="text-slate-400 uppercase text-[8px] font-bold">Bag Type</span>
            <span className="font-semibold text-slate-800">{bagType}</span>
          </div>
          <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
            <span className="text-slate-400 uppercase text-[8px] font-bold">Top Type</span>
            <span className="font-semibold text-slate-800">{quickSelections.topType}</span>
          </div>
          <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
            <span className="text-slate-400 uppercase text-[8px] font-bold">Bottom Type</span>
            <span className="font-semibold text-slate-800">{quickSelections.bottomType}</span>
          </div>
          <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
            <span className="text-slate-400 uppercase text-[8px] font-bold">SWL / SF</span>
            <span className="font-bold text-slate-900">{swl} KG / {safetyFactor}</span>
          </div>
          <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
            <span className="text-slate-400 uppercase text-[8px] font-bold">Dimensions (Ext.)</span>
            <span className="font-semibold text-slate-850">{dimensions.externalWidth} × {dimensions.externalLength} × {dimensions.externalHeight} {dimensions.unit}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-400 uppercase text-[8px] font-bold">Bag Weight</span>
            <span className="font-bold text-slate-900">{bagWeight} KG</span>
          </div>
        </div>

        <button className="w-full flex items-center justify-center gap-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[10px] py-2 rounded-lg transition-all shadow-sm active:scale-98">
          <Pencil size={11} />
          Lock Design Spec
        </button>
      </div>

    </div>
  );
};
