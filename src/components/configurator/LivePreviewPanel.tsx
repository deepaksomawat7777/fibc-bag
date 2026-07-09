import { 
  Search, 
  Maximize, 
  Minimize,
  RefreshCw
} from 'lucide-react';
import { CanvasLayout } from '@/components/layout';
import { FibcBagModel } from '@/components/three/FibcBagModel';
import { useConfiguratorStore } from '@/store/configuratorStore';

export const LivePreviewPanel: React.FC = () => {
  const {
    viewportAngle,
    setViewportAngle,
    autoRotate,
    toggleAutoRotate,
    zoomLevel,
    toggleZoom,
    isFullscreen,
    toggleFullscreen,
    triggerResetCamera,
  } = useConfiguratorStore();

  const viewOptions = [
    {
      id: 'front' as const,
      label: 'Front View',
      svg: (
        <svg viewBox="0 0 40 40" className="w-10 h-10 text-indigo-600">
          {/* Main Body */}
          <rect x="10" y="16" width="20" height="20" rx="2" fill="#f1f5f9" stroke="currentColor" strokeWidth="1.5" />
          {/* Loops */}
          <path d="M12 16 C12 8, 16 8, 16 16" fill="none" stroke="#2563eb" strokeWidth="1.5" />
          <path d="M24 16 C24 8, 28 8, 28 16" fill="none" stroke="#2563eb" strokeWidth="1.5" />
          {/* Duffle Top */}
          <path d="M10 16 L20 12 L30 16" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )
    },
    {
      id: 'side' as const,
      label: 'Side View',
      svg: (
        <svg viewBox="0 0 40 40" className="w-10 h-10 text-indigo-600">
          {/* Main Body */}
          <rect x="10" y="16" width="20" height="20" rx="2" fill="#f1f5f9" stroke="currentColor" strokeWidth="1.5" />
          {/* Loops (Front & Back merged on side view) */}
          <path d="M14 16 C14 8, 18 8, 18 16" fill="none" stroke="#2563eb" strokeWidth="1.5" />
          <path d="M22 16 C22 8, 26 8, 26 16" fill="none" stroke="#2563eb" strokeWidth="1.5" />
          {/* Document label mockup */}
          <rect x="22" y="20" width="5" height="7" fill="#cbd5e1" />
        </svg>
      )
    },
    {
      id: 'top' as const,
      label: 'Top View',
      svg: (
        <svg viewBox="0 0 40 40" className="w-10 h-10 text-indigo-600">
          {/* Main Body Top Profile */}
          <rect x="10" y="10" width="20" height="20" rx="3" fill="#f1f5f9" stroke="currentColor" strokeWidth="1.5" />
          {/* Loops corner anchors */}
          <circle cx="13" cy="13" r="2.5" fill="#2563eb" />
          <circle cx="27" cy="13" r="2.5" fill="#2563eb" />
          <circle cx="13" cy="27" r="2.5" fill="#2563eb" />
          <circle cx="27" cy="27" r="2.5" fill="#2563eb" />
          {/* Duffle top gathered center */}
          <circle cx="20" cy="20" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="1.5" fill="currentColor" />
        </svg>
      )
    },
    {
      id: 'bottom' as const,
      label: 'Bottom View',
      svg: (
        <svg viewBox="0 0 40 40" className="w-10 h-10 text-indigo-600">
          {/* Main Body Bottom Profile */}
          <rect x="10" y="10" width="20" height="20" rx="3" fill="#f1f5f9" stroke="currentColor" strokeWidth="1.5" />
          {/* Spout opening */}
          <circle cx="20" cy="20" r="6" fill="#cbd5e1" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="4" fill="#94a3b8" />
        </svg>
      )
    },
    {
      id: 'rotate3d' as const,
      label: '3D Rotate',
      svg: (
        <svg viewBox="0 0 40 40" className="w-10 h-10 text-indigo-600">
          {/* 3D Wire Box */}
          <path d="M12 28 L20 32 L30 27 L30 16 L20 12 L12 17 Z" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M12 17 L20 21 L30 16" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M20 21 L20 32" fill="none" stroke="currentColor" strokeWidth="1" />
          {/* Spin arrows */}
          <path d="M8 20 A 12 12 0 1 1 32 20" fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3,3" />
          <path d="M32 20 L35 22 M32 20 L29 22" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    }
  ];

  return (
    <div className={`flex flex-col h-full min-h-0 space-y-3.5 select-none ${
      isFullscreen ? 'fixed inset-0 bg-slate-950 p-6 z-50 overflow-hidden w-screen h-screen' : ''
    }`}>
      
      {/* 1. HEADER SECTION */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
              Live Preview
            </h3>
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold tracking-widest bg-emerald-500/15 border border-emerald-500/20 text-emerald-500 uppercase leading-none">
              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping"></span>
              Live
            </span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Rotate or zoom to view your bag</span>
        </div>

        {/* View Controls (Rotate, Zoom, Fullscreen) */}
        <div className="flex items-center gap-1.5">
          {/* Auto rotate toggle (Only works in 3D Rotate mode) */}
          <button
            onClick={toggleAutoRotate}
            disabled={viewportAngle !== 'rotate3d'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold transition-all ${
              autoRotate && viewportAngle === 'rotate3d'
                ? 'bg-indigo-50 border-indigo-200 text-indigo-650 shadow-sm'
                : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            <RefreshCw size={12} className={autoRotate && viewportAngle === 'rotate3d' ? 'animate-spin' : ''} />
            Rotate
          </button>

          {/* Zoom toggle */}
          <button
            onClick={toggleZoom}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold transition-all ${
              zoomLevel > 1
                ? 'bg-indigo-50 border-indigo-200 text-indigo-650 shadow-sm'
                : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
            }`}
          >
            <Search size={12} />
            Zoom
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 transition-colors shadow-sm"
            aria-label="Toggle fullscreen viewport"
          >
            {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
        </div>
      </div>

      {/* 2. 3D CANVAS VIEWPORT */}
      <div className={`relative flex-1 ${isFullscreen ? 'h-[calc(100vh-180px)]' : 'h-[360px] md:h-[420px]'}`}>
        <CanvasLayout>
          <FibcBagModel />
        </CanvasLayout>
      </div>

      {/* 3. VIEW ANGLE THUMBNAILS LIST */}
      <div className="grid grid-cols-5 gap-2">
        {viewOptions.map((option) => {
          const isActive = viewportAngle === option.id;
          return (
            <button
              key={option.id}
              onClick={() => {
                if (isActive) {
                  triggerResetCamera();
                } else {
                  setViewportAngle(option.id);
                }
              }}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all duration-200 bg-white group ${
                isActive
                  ? 'border-indigo-500/80 ring-2 ring-indigo-500/10 shadow-sm shadow-indigo-650/5'
                  : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50/50'
              }`}
            >
              <div className="transition-transform duration-200 group-hover:scale-105">
                {option.svg}
              </div>
              <span className={`text-[9px] font-semibold tracking-tight mt-1.5 ${
                isActive ? 'text-indigo-600 font-bold' : 'text-slate-500'
              }`}>
                {option.label}
              </span>
            </button>
          );
        })}
      </div>

    </div>
  );
};
