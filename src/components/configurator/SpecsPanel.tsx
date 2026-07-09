import React from 'react';
import { useConfiguratorStore } from '@/store/configuratorStore';

export const SpecsPanel: React.FC = () => {
  const {
    quickSelections,
    fabricGsm,
    topHeight,
    tieTapeType,
    tieTapeLength,
    spoutDiameter,
    spoutLength,
    spoutClosureType,
    spoutClosureLength,
    loopLength,
    loopWidth,
    loopColor,
    fabricType,
    uvProtection,
    fabricColor,
    handlingLabel,
    documentPouch,
    hoveredComponent,
    setHoveredComponent,
  } = useConfiguratorStore();

  const componentIndex = [
    { id: 1, labelNum: '1', name: 'Lift Loops', desc: `4 Loop, ${loopLength} cm length, ${loopColor}`, dotColor: 'bg-blue-600' },
    { id: 2, labelNum: '2', name: 'Duffle Top', desc: `${topHeight} cm height`, dotColor: 'bg-violet-650' },
    { id: 3, labelNum: '3', name: 'Tie Tape (Top)', desc: `${tieTapeType} x ${tieTapeLength} m`, dotColor: 'bg-orange-500' },
    { id: 4, labelNum: '4', name: 'Body', desc: `${quickSelections.bodyType}, ${fabricGsm} GSM`, dotColor: 'bg-emerald-500' },
    { id: 5, labelNum: '5', name: 'Bottom Spout', desc: `${spoutDiameter} cm Dia x ${spoutLength} cm Long`, dotColor: 'bg-sky-400' },
    { id: 6, labelNum: '6', name: 'Spout Closure', desc: `${spoutClosureType} x ${spoutClosureLength} m`, dotColor: 'bg-pink-500' },
    { id: 7, labelNum: '7', name: 'Handling Label', desc: `${handlingLabel}`, dotColor: 'bg-amber-500' },
    { id: 8, labelNum: '8', name: 'Document Pouch', desc: `${documentPouch}`, dotColor: 'bg-indigo-500' },
  ];

  const specsList = [
    { key: 'Top Type', val: quickSelections.topType },
    { key: 'Top Height', val: `${topHeight} cm` },
    { key: 'Bottom Type', val: quickSelections.bottomType },
    { key: 'Spout Diameter', val: `${spoutDiameter} cm` },
    { key: 'Spout Length', val: `${spoutLength} cm` },
    { key: 'Loop Type', val: quickSelections.loopType },
    { key: 'Loop Length', val: `${loopLength} cm` },
    { key: 'Loop Width', val: `${loopWidth} cm` },
    { key: 'Fabric GSM', val: `${fabricGsm} GSM` },
    { key: 'Coating', val: fabricType },
    { key: 'UV Protection', val: uvProtection },
    { key: 'Color', val: fabricColor },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pr-1.5 select-none space-y-4">
      
      {/* 1. COMPONENT INDEX CARD */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
          Component Index
        </h3>
        
        {/* Index Items List */}
        <div className="space-y-2">
          {componentIndex.map((item) => {
            const isHovered = hoveredComponent === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredComponent(item.id)}
                onMouseLeave={() => setHoveredComponent(null)}
                className={`flex items-center justify-between py-1.5 px-2 rounded-xl transition-all duration-200 group border cursor-default ${
                  isHovered
                    ? 'bg-indigo-50/70 border-indigo-200/40 shadow-sm'
                    : 'border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Number Badge */}
                  <div
                    className={`w-5.5 h-5.5 rounded-full border text-[10px] flex items-center justify-center font-mono font-bold transition-colors ${
                      isHovered
                        ? 'bg-indigo-600 border-indigo-650 text-white shadow-sm'
                        : 'border-slate-200 bg-indigo-50/20 text-indigo-700/90'
                    }`}
                  >
                    {item.labelNum}
                  </div>
                  
                  {/* Name & Description */}
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{item.desc}</span>
                  </div>
                </div>

                {/* Color indicator dot */}
                <div className={`w-2 h-2 rounded-full ${item.dotColor} shadow-inner transition-transform group-hover:scale-125`} />
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. KEY SPECIFICATIONS CARD */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
          Key Specifications
        </h3>

        {/* Double-column Grid List */}
        <div className="grid grid-cols-2 gap-y-3.5 gap-x-6 text-[11px] font-medium">
          {specsList.map((spec, i) => (
            <div key={i} className="flex flex-col space-y-0.5 border-b border-slate-50 pb-1.5">
              <span className="text-slate-400 font-semibold tracking-wide text-[9px] uppercase">
                {spec.key}
              </span>
              <span className="text-slate-800 font-bold">
                {spec.val}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
