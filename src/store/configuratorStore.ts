import { create } from 'zustand';

export interface BagDimensions {
  internalWidth: number;
  internalLength: number;
  internalHeight: number;
  externalWidth: number;
  externalLength: number;
  externalHeight: number;
  unit: 'cm' | 'inch';
}

export interface QuickSelections {
  topType: string;
  bottomType: string;
  loopType: string;
  bodyType: string;
  printing: string;
}

export interface ConfiguratorState {
  activeStep: number;
  bagType: string;
  productionLine: string;
  bagCategory: string;
  dimensions: BagDimensions;
  swl: number;
  safetyFactor: string;
  bagWeight: number;
  fabricGsm: number;
  qtyPerPallet: number;
  qtyPerBale: number;
  quickSelections: QuickSelections;
  
  // Step 2: Top Configuration
  topHeight: number;
  tieTapeType: string;
  tieTapeLength: number;

  // Step 3: Bottom Configuration
  spoutDiameter: number;
  spoutLength: number;
  spoutClosureType: string;
  spoutClosureLength: number;

  // Step 4: Lift Loops
  loopLength: number;
  loopWidth: number;
  loopColor: string;

  // Step 5: Body & Fabric
  fabricType: string;
  uvProtection: string;
  fabricColor: string;

  // Step 6: Printing
  printingArea: string;
  inkColor: string;

  // Step 7: Handling & Accessories
  handlingLabel: string;
  documentPouch: string;
  pouchPosition: string;

  // Step 8: Packaging
  packingMode: string;
  palletMaterial: string;
  palletWrapping: string;

  // Viewport & Interactivity
  viewportAngle: 'front' | 'side' | 'top' | 'bottom' | 'rotate3d';
  autoRotate: boolean;
  zoomLevel: number; // 1 = normal, 1.5 = zoomed in
  isFullscreen: boolean;
  hoveredComponent: number | null; // 1 to 8, or null
  resetCameraTrigger: number; // Counter trigger for view resetting
  
  // Actions
  setActiveStep: (step: number) => void;
  setBagType: (type: string) => void;
  setProductionLine: (line: string) => void;
  setBagCategory: (category: string) => void;
  setDimensions: (dims: Partial<BagDimensions>) => void;
  setSwl: (swl: number) => void;
  setSafetyFactor: (sf: string) => void;
  setBagWeight: (weight: number) => void;
  setFabricGsm: (gsm: number) => void;
  setQtyPerPallet: (qty: number) => void;
  setQtyPerBale: (qty: number) => void;
  setQuickSelection: (key: keyof QuickSelections, value: string) => void;
  
  // Step 2 Setters
  setTopHeight: (height: number) => void;
  setTieTapeType: (type: string) => void;
  setTieTapeLength: (length: number) => void;

  // Step 3 Setters
  setSpoutDiameter: (diameter: number) => void;
  setSpoutLength: (length: number) => void;
  setSpoutClosureType: (type: string) => void;
  setSpoutClosureLength: (length: number) => void;

  // Step 4 Setters
  setLoopLength: (length: number) => void;
  setLoopWidth: (width: number) => void;
  setLoopColor: (color: string) => void;

  // Step 5 Setters
  setFabricType: (type: string) => void;
  setUvProtection: (uv: string) => void;
  setFabricColor: (color: string) => void;

  // Step 6 Setters
  setPrintingArea: (area: string) => void;
  setInkColor: (color: string) => void;

  // Step 7 Setters
  setHandlingLabel: (label: string) => void;
  setDocumentPouch: (pouch: string) => void;
  setPouchPosition: (position: string) => void;

  // Step 8 Setters
  setPackingMode: (mode: string) => void;
  setPalletMaterial: (material: string) => void;
  setPalletWrapping: (wrapping: string) => void;

  // Viewport Setters
  setViewportAngle: (angle: 'front' | 'side' | 'top' | 'bottom' | 'rotate3d') => void;
  toggleAutoRotate: () => void;
  toggleZoom: () => void;
  toggleFullscreen: () => void;
  setHoveredComponent: (num: number | null) => void;
  triggerResetCamera: () => void;
  resetAll: () => void;
}

const initialDimensions: BagDimensions = {
  internalWidth: 91.5,
  internalLength: 91.5,
  internalHeight: 160,
  externalWidth: 95,
  externalLength: 95,
  externalHeight: 165,
  unit: 'cm',
};

const initialQuickSelections: QuickSelections = {
  topType: 'Duffle Top',
  bottomType: 'Discharge Spout',
  loopType: 'Cross Corner (4 Loop)',
  bodyType: 'Circular',
  printing: 'No Printing',
};

const initialState = {
  activeStep: 1,
  bagType: 'FIBC (Jumbo Bag)',
  productionLine: 'Circular',
  bagCategory: 'Standard',
  dimensions: initialDimensions,
  swl: 1000,
  safetyFactor: '5:1',
  bagWeight: 2.35,
  fabricGsm: 170,
  qtyPerPallet: 200,
  qtyPerBale: 50,
  quickSelections: initialQuickSelections,
  
  // Step 2: Top Configuration
  topHeight: 90,
  tieTapeType: '1/2" PP Tape',
  tieTapeLength: 1.0,

  // Step 3: Bottom Configuration
  spoutDiameter: 36,
  spoutLength: 46,
  spoutClosureType: '1/2" PP Tape',
  spoutClosureLength: 1.35,

  // Step 4: Lift Loops
  loopLength: 25,
  loopWidth: 5,
  loopColor: 'Blue',

  // Step 5: Body & Fabric
  fabricType: 'Coated',
  uvProtection: '1200 Hours',
  fabricColor: 'White',

  // Step 6: Printing
  printingArea: 'None',
  inkColor: 'Black',

  // Step 7: Handling & Accessories
  handlingLabel: '1 Label',
  documentPouch: '10 x 12" Zip Lock',
  pouchPosition: 'Front Face',

  // Step 8: Packaging
  packingMode: 'Pallet',
  palletMaterial: 'Wood',
  palletWrapping: 'Stretch Wrap',

  // Viewport & Interactivity
  viewportAngle: 'rotate3d' as const,
  autoRotate: false,
  zoomLevel: 1,
  isFullscreen: false,
  hoveredComponent: null,
  resetCameraTrigger: 0,
};

export const useConfiguratorStore = create<ConfiguratorState>((set) => ({
  ...initialState,
  setActiveStep: (step) => set({ activeStep: step }),
  setBagType: (bagType) => set({ bagType }),
  setProductionLine: (productionLine) => set({ productionLine }),
  setBagCategory: (bagCategory) => set({ bagCategory }),
  setDimensions: (dims) => set((state) => ({ dimensions: { ...state.dimensions, ...dims } })),
  setSwl: (swl) => set({ swl }),
  setSafetyFactor: (safetyFactor) => set({ safetyFactor }),
  setBagWeight: (bagWeight) => set({ bagWeight }),
  setFabricGsm: (fabricGsm) => set({ fabricGsm }),
  setQtyPerPallet: (qtyPerPallet) => set({ qtyPerPallet }),
  setQtyPerBale: (qtyPerBale) => set({ qtyPerBale }),
  setQuickSelection: (key, value) => set((state) => ({
    quickSelections: { ...state.quickSelections, [key]: value }
  })),

  // Step 2 Setters
  setTopHeight: (topHeight) => set({ topHeight }),
  setTieTapeType: (tieTapeType) => set({ tieTapeType }),
  setTieTapeLength: (tieTapeLength) => set({ tieTapeLength }),

  // Step 3 Setters
  setSpoutDiameter: (spoutDiameter) => set({ spoutDiameter }),
  setSpoutLength: (spoutLength) => set({ spoutLength }),
  setSpoutClosureType: (spoutClosureType) => set({ spoutClosureType }),
  setSpoutClosureLength: (spoutClosureLength) => set({ spoutClosureLength }),

  // Step 4 Setters
  setLoopLength: (loopLength) => set({ loopLength }),
  setLoopWidth: (loopWidth) => set({ loopWidth }),
  setLoopColor: (loopColor) => set({ loopColor }),

  // Step 5 Setters
  setFabricType: (fabricType) => set({ fabricType }),
  setUvProtection: (uvProtection) => set({ uvProtection }),
  setFabricColor: (fabricColor) => set({ fabricColor }),

  // Step 6 Setters
  setPrintingArea: (printingArea) => set({ printingArea }),
  setInkColor: (inkColor) => set({ inkColor }),

  // Step 7 Setters
  setHandlingLabel: (handlingLabel) => set({ handlingLabel }),
  setDocumentPouch: (documentPouch) => set({ documentPouch }),
  setPouchPosition: (pouchPosition) => set({ pouchPosition }),

  // Step 8 Setters
  setPackingMode: (packingMode) => set({ packingMode }),
  setPalletMaterial: (palletMaterial) => set({ palletMaterial }),
  setPalletWrapping: (palletWrapping) => set({ palletWrapping }),

  // Viewport Setters
  setViewportAngle: (viewportAngle) => set({ viewportAngle }),
  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),
  toggleZoom: () => set((state) => ({ zoomLevel: state.zoomLevel === 1 ? 1.5 : 1 })),
  toggleFullscreen: () => set((state) => ({ isFullscreen: !state.isFullscreen })),
  setHoveredComponent: (hoveredComponent) => set({ hoveredComponent }),
  triggerResetCamera: () => set((state) => ({ resetCameraTrigger: state.resetCameraTrigger + 1 })),
  resetAll: () => set(initialState),
}));
