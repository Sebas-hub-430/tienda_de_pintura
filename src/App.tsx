import React, { useEffect, useMemo, useState } from 'react';
import {
  FlaskConical,
  History,
  LayoutGrid,
  Menu,
  Package,
  Palette,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { AdvancedSearchBar } from './components/AdvancedSearchBar';
import { ParallelOverview } from './components/ParallelOverview';
import { FinishedInventoryTable } from './components/FinishedInventoryTable';
import { LabMaterialsPanel } from './components/LabMaterialsPanel';
import { CategorySegmentationView } from './components/CategorySegmentationView';
import { MovementsLogView } from './components/MovementsLogView';
import {
  MixFormulaPayload,
  TintingMixerModal,
} from './components/TintingMixerModal';
import {
  StockMovementModal,
  StockTarget,
} from './components/StockMovementModal';
import {
  FormModalMode,
  ProductFormModal,
} from './components/ProductFormModal';
import {
  INITIAL_FINISHED_PRODUCTS,
  INITIAL_LAB_BASES,
  INITIAL_LAB_TINTS,
  INITIAL_MOVEMENTS,
} from './data/initialInventory';
import {
  FinishedProduct,
  IndustrialSegment,
  LabBaseMaterial,
  LabPureTint,
  MovementRecord,
  PaintCategory,
  PaintSubcategory,
  SearchFilterState,
} from './types/inventory';
import { evaluateColorMatch } from './utils/colorUtils';

type AppTab =
  | 'paralelo'
  | 'terminados'
  | 'laboratorio'
  | 'categorias'
  | 'movimientos';

const STORAGE_KEY = 'pintures_inventory_state_v1';

const DEFAULT_FILTERS: SearchFilterState = {
  query: '',
  track: 'todos',
  productType: 'todos',
  paintCategory: 'todas',
  paintSubcategory: 'todas',
  industrialProfile: 'todos',
  lotQuery: '',
  colorMode: 'todos',
  hexQuery: '',
  rgbQuery: { r: '', g: '', b: '' },
  pantoneQuery: '',
  colorTolerance: 45,
  onlyLowStock: false,
};

function normalizeSearchQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/piliuretano/g, 'poliuretano');
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('paralelo');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [finishedProducts, setFinishedProducts] = useState<FinishedProduct[]>(
    () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.finishedProducts)) {
            return parsed.finishedProducts;
          }
        }
      } catch {
        // Ignore malformed localStorage
      }
      return INITIAL_FINISHED_PRODUCTS;
    }
  );

  const [labBases, setLabBases] = useState<LabBaseMaterial[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.labBases)) return parsed.labBases;
      }
    } catch {
      // Ignore
    }
    return INITIAL_LAB_BASES;
  });

  const [labTints, setLabTints] = useState<LabPureTint[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.labTints)) return parsed.labTints;
      }
    } catch {
      // Ignore
    }
    return INITIAL_LAB_TINTS;
  });

  const [movements, setMovements] = useState<MovementRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.movements)) return parsed.movements;
      }
    } catch {
      // Ignore
    }
    return INITIAL_MOVEMENTS;
  });

  const [filters, setFilters] = useState<SearchFilterState>(DEFAULT_FILTERS);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [stockTarget, setStockTarget] = useState<StockTarget | null>(null);
  const [formModal, setFormModal] = useState<FormModalMode>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          finishedProducts,
          labBases,
          labTints,
          movements,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [finishedProducts, labBases, labTints, movements]);

  const availableLots = useMemo(() => {
    const set = new Set<string>();
    finishedProducts.forEach((p) => set.add(p.lot));
    labBases.forEach((b) => set.add(b.lot));
    labTints.forEach((t) => set.add(t.lot));
    return Array.from(set).sort();
  }, [finishedProducts, labBases, labTints]);

  const filteredFinished = useMemo(() => {
    if (filters.track === 'laboratorio') return [];
    if (
      filters.productType === 'Base' ||
      filters.productType === 'Tinte puro'
    ) {
      return [];
    }

    const q = normalizeSearchQuery(filters.query);
    const lotQ = filters.lotQuery.trim().toLowerCase();

    return finishedProducts
      .map((item) => {
        const colorMatch = evaluateColorMatch(item.color, filters);
        return { item, colorMatch };
      })
      .filter(({ item, colorMatch }) => {
        if (!colorMatch.matches) return false;

        if (
          filters.productType !== 'todos' &&
          item.productType !== filters.productType
        ) {
          return false;
        }

        if (
          filters.paintCategory !== 'todas' &&
          item.category !== filters.paintCategory
        ) {
          return false;
        }

        if (filters.paintSubcategory !== 'todas') {
          const matchesSub =
            item.subcategory === filters.paintSubcategory ||
            item.industrialChannel === filters.paintSubcategory;
          if (!matchesSub) return false;
        }

        if (filters.industrialProfile !== 'todos') {
          const matchesProf =
            item.industrialChannel === filters.industrialProfile ||
            item.subcategory === filters.industrialProfile;
          if (!matchesProf) return false;
        }

        if (lotQ && !item.lot.toLowerCase().includes(lotQ)) {
          return false;
        }

        if (filters.onlyLowStock && item.stock > item.minStock) {
          return false;
        }

        if (q) {
          const haystack = [
            item.name,
            item.sku,
            item.brand,
            item.productType,
            item.category || '',
            item.subcategory || '',
            item.industrialChannel || '',
            item.lot,
            item.location,
            item.notes || '',
            item.color?.name || '',
            item.color?.hex || '',
            item.color?.pantone || '',
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (
          a.colorMatch.distance !== undefined &&
          b.colorMatch.distance !== undefined
        ) {
          return a.colorMatch.distance - b.colorMatch.distance;
        }
        return 0;
      })
      .map(({ item }) => item);
  }, [finishedProducts, filters]);

  const filteredBases = useMemo(() => {
    if (filters.track === 'terminados') return [];
    if (
      filters.productType !== 'todos' &&
      filters.productType !== 'Base'
    ) {
      return [];
    }
    if (filters.colorMode !== 'todos') return [];

    const q = normalizeSearchQuery(filters.query);
    const lotQ = filters.lotQuery.trim().toLowerCase();

    return labBases.filter((base) => {
      if (
        filters.paintCategory !== 'todas' &&
        base.category !== filters.paintCategory
      ) {
        return false;
      }
      if (lotQ && !base.lot.toLowerCase().includes(lotQ)) return false;
      if (filters.onlyLowStock && base.stockGallons > base.minGallons) {
        return false;
      }
      if (q) {
        const haystack = [
          base.name,
          base.sku,
          base.baseType,
          base.category,
          base.lot,
          base.location,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [labBases, filters]);

  const filteredTints = useMemo(() => {
    if (filters.track === 'terminados') return [];
    if (
      filters.productType !== 'todos' &&
      filters.productType !== 'Tinte puro'
    ) {
      return [];
    }

    const q = normalizeSearchQuery(filters.query);
    const lotQ = filters.lotQuery.trim().toLowerCase();

    return labTints
      .map((tint) => ({
        tint,
        colorMatch: evaluateColorMatch(tint.color, filters),
      }))
      .filter(({ tint, colorMatch }) => {
        if (!colorMatch.matches) return false;
        if (
          filters.paintCategory !== 'todas' &&
          !tint.compatibleWith.includes(filters.paintCategory)
        ) {
          return false;
        }
        if (lotQ && !tint.lot.toLowerCase().includes(lotQ)) return false;
        if (filters.onlyLowStock && tint.stockMl > tint.minMl) return false;
        if (q) {
          const haystack = [
            tint.name,
            tint.sku,
            tint.pigmentCode,
            tint.lot,
            tint.location,
            tint.color.name,
            tint.color.hex,
            tint.color.pantone,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (
          a.colorMatch.distance !== undefined &&
          b.colorMatch.distance !== undefined
        ) {
          return a.colorMatch.distance - b.colorMatch.distance;
        }
        return 0;
      })
      .map(({ tint }) => tint);
  }, [labTints, filters]);

  const filteredMovements = useMemo(() => {
    const q = normalizeSearchQuery(filters.query);
    const lotQ = filters.lotQuery.trim().toLowerCase();

    return movements.filter((m) => {
      if (filters.track !== 'todos' && m.track !== filters.track) return false;
      if (
        filters.industrialProfile !== 'todos' &&
        m.actorProfile !== filters.industrialProfile
      ) {
        return false;
      }
      if (lotQ && !m.lot.toLowerCase().includes(lotQ)) return false;
      if (q) {
        const haystack = [
          m.itemName,
          m.sku,
          m.lot,
          m.action,
          m.actorProfile,
          m.reason,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [movements, filters]);

  const totalFilteredResults =
    filteredFinished.length + filteredBases.length + filteredTints.length;

  const handleConfirmStockMovement = (payload: {
    target: StockTarget;
    action: 'Entrada' | 'Salida' | 'Ajuste';
    amount: number;
    actorProfile: IndustrialSegment;
    reason: string;
  }) => {
    const { target, action, amount, actorProfile, reason } = payload;
    const nowIso = new Date().toISOString();
    let delta = 0;

    if (target.kind === 'finished') {
      setFinishedProducts((prev) =>
        prev.map((item) => {
          if (item.id !== target.id) return item;
          const nextStock =
            action === 'Entrada'
              ? item.stock + amount
              : action === 'Salida'
                ? Math.max(0, item.stock - amount)
                : amount;
          delta = nextStock - item.stock;
          return { ...item, stock: nextStock, updatedAt: nowIso };
        })
      );
      delta =
        action === 'Entrada'
          ? amount
          : action === 'Salida'
            ? -amount
            : amount - target.currentStock;
    } else if (target.kind === 'base') {
      setLabBases((prev) =>
        prev.map((b) => {
          if (b.id !== target.id) return b;
          const nextStock =
            action === 'Entrada'
              ? b.stockGallons + amount
              : action === 'Salida'
                ? Math.max(0, b.stockGallons - amount)
                : amount;
          return {
            ...b,
            stockGallons: Number(nextStock.toFixed(2)),
            updatedAt: nowIso,
          };
        })
      );
      delta =
        action === 'Entrada'
          ? amount
          : action === 'Salida'
            ? -amount
            : Number((amount - target.currentStock).toFixed(2));
    } else {
      setLabTints((prev) =>
        prev.map((t) => {
          if (t.id !== target.id) return t;
          const nextStock =
            action === 'Entrada'
              ? t.stockMl + amount
              : action === 'Salida'
                ? Math.max(0, t.stockMl - amount)
                : amount;
          return { ...t, stockMl: nextStock, updatedAt: nowIso };
        })
      );
      delta =
        action === 'Entrada'
          ? amount
          : action === 'Salida'
            ? -amount
            : amount - target.currentStock;
    }

    const record: MovementRecord = {
      id: `mov-${Date.now()}`,
      timestamp: nowIso,
      track: target.track,
      itemId: target.id,
      itemName: target.name,
      sku: target.sku,
      lot: target.lot,
      action,
      quantityDelta: delta,
      unit: target.unit,
      actorProfile,
      reason,
    };

    setMovements((prev) => [record, ...prev]);
  };

  const handleExecuteMix = (payload: MixFormulaPayload) => {
    const nowIso = new Date().toISOString();
    const newMovements: MovementRecord[] = [];
    const baseObj = labBases.find((b) => b.id === payload.baseId);

    if (baseObj) {
      setLabBases((prev) =>
        prev.map((b) =>
          b.id === baseObj.id
            ? {
                ...b,
                stockGallons: Number(
                  Math.max(0, b.stockGallons - payload.gallons).toFixed(2)
                ),
                updatedAt: nowIso,
              }
            : b
        )
      );
      newMovements.push({
        id: `mov-mix-b-${Date.now()}`,
        timestamp: nowIso,
        track: 'laboratorio',
        itemId: baseObj.id,
        itemName: baseObj.name,
        sku: baseObj.sku,
        lot: baseObj.lot,
        action: 'Preparación Lab',
        quantityDelta: -payload.gallons,
        unit: 'galones',
        actorProfile: payload.industrialChannel,
        reason: `Fórmula ${payload.color.name} (${payload.color.hex} · ${payload.lot})`,
      });
    }

    if (payload.tints.length > 0) {
      setLabTints((prev) =>
        prev.map((t) => {
          const used = payload.tints.find((line) => line.tintId === t.id);
          if (!used) return t;
          return {
            ...t,
            stockMl: Math.max(0, t.stockMl - used.ml),
            updatedAt: nowIso,
          };
        })
      );

      payload.tints.forEach((line, idx) => {
        const tintObj = labTints.find((t) => t.id === line.tintId);
        if (!tintObj) return;
        newMovements.push({
          id: `mov-mix-t-${Date.now()}-${idx}`,
          timestamp: nowIso,
          track: 'laboratorio',
          itemId: tintObj.id,
          itemName: tintObj.name,
          sku: tintObj.sku,
          lot: tintObj.lot,
          action: 'Preparación Lab',
          quantityDelta: -line.ml,
          unit: 'ml',
          actorProfile: payload.industrialChannel,
          reason: `Dosificación para ${payload.color.name} (${payload.lot})`,
        });
      });
    }

    if (payload.registerFinished) {
      const skuPrefix =
        payload.category === 'Arquitectónica'
          ? 'ARQ'
          : payload.category === 'Automotriz'
            ? 'AUT'
            : 'IND';
      const newFinished: FinishedProduct = {
        id: `fp-mix-${Date.now()}`,
        sku: `PT-${skuPrefix}-${Math.floor(300 + Math.random() * 699)}`,
        name: payload.productName,
        brand: 'PINTURE´S Lab',
        productType: 'Pinturas listas',
        category: payload.category,
        subcategory: payload.subcategory,
        industrialChannel: payload.industrialChannel,
        color: payload.color,
        lot: payload.lot,
        unit: 'galones',
        stock: payload.gallons,
        minStock: 2,
        price: payload.pricePerGallon,
        location: 'Mostrador Colorimetría · Despacho',
        updatedAt: nowIso,
        notes: `Preparado desde ${baseObj?.name || 'base'} en laboratorio.`,
      };
      setFinishedProducts((prev) => [newFinished, ...prev]);

      newMovements.push({
        id: `mov-mix-f-${Date.now()}`,
        timestamp: nowIso,
        track: 'terminados',
        itemId: newFinished.id,
        itemName: newFinished.name,
        sku: newFinished.sku,
        lot: newFinished.lot,
        action: 'Entrada',
        quantityDelta: payload.gallons,
        unit: 'galones',
        actorProfile: payload.industrialChannel,
        reason: `Lote formulado en laboratorio (${payload.color.pantone})`,
      });
    }

    setMovements((prev) => [...newMovements, ...prev]);
  };

  const handleSaveFinished = (item: FinishedProduct, isEdit: boolean) => {
    setFinishedProducts((prev) =>
      isEdit ? prev.map((p) => (p.id === item.id ? item : p)) : [item, ...prev]
    );
  };

  const handleSaveBase = (base: LabBaseMaterial, isEdit: boolean) => {
    setLabBases((prev) =>
      isEdit ? prev.map((b) => (b.id === base.id ? base : b)) : [base, ...prev]
    );
  };

  const handleSaveTint = (tint: LabPureTint, isEdit: boolean) => {
    setLabTints((prev) =>
      isEdit ? prev.map((t) => (t.id === tint.id ? tint : t)) : [tint, ...prev]
    );
  };

  const handleResetDemo = () => {
    setFinishedProducts(INITIAL_FINISHED_PRODUCTS);
    setLabBases(INITIAL_LAB_BASES);
    setLabTints(INITIAL_LAB_TINTS);
    setMovements(INITIAL_MOVEMENTS);
    setFilters(DEFAULT_FILTERS);
    localStorage.removeItem(STORAGE_KEY);
  };

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'paralelo', label: 'Control Paralelo', icon: LayoutGrid },
    { id: 'terminados', label: 'Productos Terminados', icon: Package },
    { id: 'laboratorio', label: 'Materia Prima Lab', icon: FlaskConical },
    { id: 'categorias', label: 'Categorías Pintura', icon: Palette },
    { id: 'movimientos', label: 'Movimientos y Lotes', icon: History },
  ];

  const currentTabTitle =
    navItems.find((n) => n.id === activeTab)?.label || 'Control Paralelo';

  return (
    <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-zinc-200 bg-zinc-50 lg:flex">
        <div>
          <div className="border-b border-zinc-200 px-5 py-4">
            <BrandLogo />
          </div>

          <nav aria-label="Navegación principal" className="space-y-1 p-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-zinc-200/80 text-zinc-900'
                      : 'text-zinc-600 hover:bg-zinc-200/40 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Industrial Profile Filter in Sidebar */}
          <div className="mx-3 mt-4 rounded-xl border border-zinc-200 bg-white p-3.5">
            <div className="text-xs font-semibold text-zinc-800">
              Segmento Industrial
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              Filtra despachos y líneas por perfil operativo:
            </p>
            <div className="mt-2.5 space-y-1">
              {(
                [
                  'todos',
                  'Clientes',
                  'Pintores',
                  'Coloristas de mostrador',
                ] as const
              ).map((prof) => (
                <button
                  key={prof}
                  type="button"
                  onClick={() => {
                    setFilters((f) => ({ ...f, industrialProfile: prof }));
                    if (activeTab === 'movimientos') return;
                    if (prof !== 'todos' && activeTab === 'laboratorio') {
                      setActiveTab('paralelo');
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                    filters.industrialProfile === prof
                      ? 'bg-zinc-900 font-medium text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  <span className="truncate">
                    {prof === 'todos' ? 'Todos los perfiles' : prof}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-200 p-4">
          <button
            type="button"
            onClick={handleResetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restablecer catálogo base
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r border-zinc-200 bg-zinc-50">
            <div>
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3.5">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200"
                  aria-label="Cerrar menú"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1 p-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                        active
                          ? 'bg-zinc-200 text-zinc-900'
                          : 'text-zinc-600 hover:bg-zinc-200/50'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-zinc-200 p-4">
              <button
                type="button"
                onClick={() => {
                  handleResetDemo();
                  setMobileNavOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restablecer catálogo base
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Breadcrumb left + 1-2 primary actions right */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg border border-zinc-200 p-2 text-zinc-700 hover:bg-zinc-50 lg:hidden"
              aria-label="Abrir navegación"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-semibold text-zinc-900 whitespace-nowrap">
                PINTURE´S
              </span>
              <span className="text-zinc-300" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-medium text-zinc-600 truncate">
                {currentTabTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMixerOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 whitespace-nowrap shrink-0"
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Preparar fórmula
            </button>
            <button
              type="button"
              onClick={() =>
                setFormModal({
                  kind: activeTab === 'laboratorio' ? 'base' : 'finished',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nuevo registro
            </button>
          </div>
        </header>

        {/* Viewport Body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 p-4 sm:p-6">
          <AdvancedSearchBar
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            availableLots={availableLots}
            totalResults={totalFilteredResults}
          />

          {activeTab === 'paralelo' && (
            <ParallelOverview
              finishedProducts={filteredFinished}
              labBases={filteredBases}
              labTints={filteredTints}
              onFilterByType={(type) => {
                setFilters((f) => ({
                  ...f,
                  track: 'terminados',
                  productType: type as SearchFilterState['productType'],
                }));
                setActiveTab('terminados');
              }}
              onFilterByCategory={(cat: PaintCategory, sub?: PaintSubcategory) => {
                setFilters((f) => ({
                  ...f,
                  track: 'terminados',
                  productType: 'Pinturas listas',
                  paintCategory: cat,
                  paintSubcategory: sub || 'todas',
                }));
                setActiveTab('terminados');
              }}
              onAdjustFinished={(item) =>
                setStockTarget({
                  track: 'terminados',
                  kind: 'finished',
                  id: item.id,
                  name: item.name,
                  sku: item.sku,
                  lot: item.lot,
                  currentStock: item.stock,
                  unit: item.unit,
                })
              }
              onAdjustBase={(base) =>
                setStockTarget({
                  track: 'laboratorio',
                  kind: 'base',
                  id: base.id,
                  name: base.name,
                  sku: base.sku,
                  lot: base.lot,
                  currentStock: base.stockGallons,
                  unit: 'galones',
                })
              }
              onAdjustTint={(tint) =>
                setStockTarget({
                  track: 'laboratorio',
                  kind: 'tint',
                  id: tint.id,
                  name: tint.name,
                  sku: tint.sku,
                  lot: tint.lot,
                  currentStock: tint.stockMl,
                  unit: 'ml',
                })
              }
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenMixer={() => setMixerOpen(true)}
            />
          )}

          {activeTab === 'terminados' && (
            <FinishedInventoryTable
              products={filteredFinished}
              onAdjustStock={(item) =>
                setStockTarget({
                  track: 'terminados',
                  kind: 'finished',
                  id: item.id,
                  name: item.name,
                  sku: item.sku,
                  lot: item.lot,
                  currentStock: item.stock,
                  unit: item.unit,
                })
              }
              onEditProduct={(item) =>
                setFormModal({ kind: 'finished', editing: item })
              }
              onCreateNew={() => setFormModal({ kind: 'finished' })}
            />
          )}

          {activeTab === 'laboratorio' && (
            <LabMaterialsPanel
              bases={filteredBases}
              tints={filteredTints}
              onAdjustBase={(base) =>
                setStockTarget({
                  track: 'laboratorio',
                  kind: 'base',
                  id: base.id,
                  name: base.name,
                  sku: base.sku,
                  lot: base.lot,
                  currentStock: base.stockGallons,
                  unit: 'galones',
                })
              }
              onEditBase={(base) =>
                setFormModal({ kind: 'base', editing: base })
              }
              onAdjustTint={(tint) =>
                setStockTarget({
                  track: 'laboratorio',
                  kind: 'tint',
                  id: tint.id,
                  name: tint.name,
                  sku: tint.sku,
                  lot: tint.lot,
                  currentStock: tint.stockMl,
                  unit: 'ml',
                })
              }
              onEditTint={(tint) =>
                setFormModal({ kind: 'tinte', editing: tint })
              }
              onOpenMixer={() => setMixerOpen(true)}
              onNewLabMaterial={(kind) => setFormModal({ kind })}
            />
          )}

          {activeTab === 'categorias' && (
            <CategorySegmentationView
              finishedProducts={filteredFinished}
              labBases={labBases}
              labTints={labTints}
              onAdjustFinished={(item) =>
                setStockTarget({
                  track: 'terminados',
                  kind: 'finished',
                  id: item.id,
                  name: item.name,
                  sku: item.sku,
                  lot: item.lot,
                  currentStock: item.stock,
                  unit: item.unit,
                })
              }
              onEditFinished={(item) =>
                setFormModal({ kind: 'finished', editing: item })
              }
              onCreateFinished={() => setFormModal({ kind: 'finished' })}
            />
          )}

          {activeTab === 'movimientos' && (
            <MovementsLogView movements={filteredMovements} />
          )}
        </main>
      </div>

      {/* Modals */}
      <TintingMixerModal
        isOpen={mixerOpen}
        bases={labBases}
        tints={labTints}
        onClose={() => setMixerOpen(false)}
        onExecuteMix={handleExecuteMix}
      />

      <StockMovementModal
        target={stockTarget}
        onClose={() => setStockTarget(null)}
        onConfirm={handleConfirmStockMovement}
      />

      <ProductFormModal
        mode={formModal}
        onClose={() => setFormModal(null)}
        onSaveFinished={handleSaveFinished}
        onSaveBase={handleSaveBase}
        onSaveTint={handleSaveTint}
      />
    </div>
  );
}
