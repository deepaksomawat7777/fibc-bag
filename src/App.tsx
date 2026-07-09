import { RootLayout } from '@/components/layout';
import { SidebarNav } from '@/components/configurator/SidebarNav';
import { LivePreviewPanel } from '@/components/configurator/LivePreviewPanel';
import { SpecsPanel } from '@/components/configurator/SpecsPanel';

function App() {
  return (
    <RootLayout>
      <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-[#f8fafc] text-slate-900 p-4 md:p-6 space-y-4">
        
        {/* 1. THREE-COLUMN CONFIGURATOR GRID */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch min-h-0">
          
          {/* Column 1: Accordion Configurator Steps (col-span-3) */}
          <div className="lg:col-span-3 h-full flex flex-col min-h-0">
            <SidebarNav />
          </div>

          {/* Column 2: 3D Viewport Live Preview (col-span-7) */}
          <div className="lg:col-span-7 h-full flex flex-col min-h-0">
            <LivePreviewPanel />
          </div>

          {/* Column 3: Specs & Annotations Index (col-span-2) */}
          <div className="lg:col-span-2 h-full flex flex-col min-h-0">
            <SpecsPanel />
          </div>

        </main>

      </div>
    </RootLayout>
  );
}

export default App;
