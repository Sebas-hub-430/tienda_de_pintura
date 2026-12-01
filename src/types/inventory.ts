export type InventoryTrack = 'terminados' | 'laboratorio';

export type FinishedProductType =
  | 'Pinturas listas'
  | 'Lijas'
  | 'Compresores'
  | 'Brochas'
  | 'Solventes';

export type LabMaterialType = 'Base' | 'Tinte puro';

export type PaintCategory = 'Arquitectónica' | 'Automotriz' | 'Industrial';

export type ArchitecturalSubcategory =
  | 'Caucho'
  | 'Esmalte'
  | 'Satinado'
  | 'Tráfico'
  | 'Impermeabilizantes';

export type AutomotiveSubcategory =
  | 'Poliéster'
  | 'Acrílico'
  | 'Poliuretano'
  | 'Fondos'
  | 'Transparentes';

export type IndustrialSegment =
  | 'Clientes'
  | 'Pintores'
  | 'Coloristas de mostrador';

export type PaintSubcategory =
  | ArchitecturalSubcategory
  | AutomotiveSubcategory
  | IndustrialSegment;

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface ColorSpec {
  name: string;
  hex: string;
  rgb: RgbColor;
  pantone: string;
}

export interface FinishedProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  productType: FinishedProductType;
  category?: PaintCategory;
  subcategory?: PaintSubcategory;
  industrialChannel?: IndustrialSegment;
  color?: ColorSpec;
  lot: string;
  unit: 'galones' | 'cuartos' | 'litros' | 'unidades' | 'pliegos' | 'kits';
  stock: number;
  minStock: number;
  price: number;
  location: string;
  updatedAt: string;
  notes?: string;
}

export interface LabBaseMaterial {
  id: string;
  sku: string;
  name: string;
  baseType: 'Pastel' | 'Media' | 'Profunda' | 'Neutra / Clear' | 'Poliéster Automotriz' | 'Epóxica Industrial';
  category: PaintCategory;
  lot: string;
  stockGallons: number;
  minGallons: number;
  capacityGallons: number;
  location: string;
  updatedAt: string;
}

export interface LabPureTint {
  id: string;
  sku: string;
  name: string;
  pigmentCode: string;
  color: ColorSpec;
  lot: string;
  stockMl: number;
  minMl: number;
  canisterCapacityMl: number;
  compatibleWith: PaintCategory[];
  location: string;
  updatedAt: string;
}

export interface MovementRecord {
  id: string;
  timestamp: string;
  track: InventoryTrack;
  itemId: string;
  itemName: string;
  sku: string;
  lot: string;
  action: 'Entrada' | 'Salida' | 'Preparación Lab' | 'Ajuste';
  quantityDelta: number;
  unit: string;
  actorProfile: IndustrialSegment;
  reason: string;
}

export type ColorSearchMode = 'todos' | 'rgb' | 'hex' | 'pantone';

export interface SearchFilterState {
  query: string;
  track: 'todos' | InventoryTrack;
  productType: 'todos' | FinishedProductType | LabMaterialType;
  paintCategory: 'todas' | PaintCategory;
  paintSubcategory: 'todas' | PaintSubcategory;
  industrialProfile: 'todos' | IndustrialSegment;
  lotQuery: string;
  colorMode: ColorSearchMode;
  hexQuery: string;
  rgbQuery: { r: string; g: string; b: string };
  pantoneQuery: string;
  colorTolerance: number;
  onlyLowStock: boolean;
}

export const PAINT_CATEGORY_SUBCATEGORIES: Record<PaintCategory, PaintSubcategory[]> = {
  Arquitectónica: ['Caucho', 'Esmalte', 'Satinado', 'Tráfico', 'Impermeabilizantes'],
  Automotriz: ['Poliéster', 'Acrílico', 'Poliuretano', 'Fondos', 'Transparentes'],
  Industrial: ['Clientes', 'Pintores', 'Coloristas de mostrador'],
};

export const FINISHED_PRODUCT_TYPES: FinishedProductType[] = [
  'Pinturas listas',
  'Lijas',
  'Compresores',
  'Brochas',
  'Solventes',
];

export const INDUSTRIAL_PROFILES: IndustrialSegment[] = [
  'Clientes',
  'Pintores',
  'Coloristas de mostrador',
];
