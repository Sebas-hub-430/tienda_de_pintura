import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  FlaskConical,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Palette,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from './supabase';
import {
  adjustStockAndLogToDb,
  ensureUserWorkspaceAndSeed,
  executeLabMixInDb,
  fetchAllInventoryForUser,
  resetCatalogInDb,
  saveFinishedProductToDb,
  saveLabBaseToDb,
  saveLabTintToDb,
  subscribeInventory,
} from './services/inventorySupabase';
import { AuthGate } from './components/AuthGate';
import { DbErrorNotice } from './components/DbErrorNotice';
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
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [dbError, setDbError] = useState<Error | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('paralelo');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [finishedProducts, setFinishedProducts] = useState<FinishedProduct[]>([]);
  const [labBases, setLabBases] = useState<LabBaseMaterial[]>([]);
  const [labTints, setLabTints] = useState<LabPureTint[]>([]);
  const [movements, setMovements] = useState<MovementRecord[]>([]);

  const [filters, setFilters] = useState<SearchFilterState>(DEFAULT_FILTERS);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [stockTarget, setStockTarget] = useState<StockTarget | null>(null);
  const [formModal, setFormModal] = useState<FormModalMode>(null);

  const syncAfterMutation = useCallback(async (uid: string) => {
    const data = await fetchAllInventoryForUser(uid);
    setFinishedProducts(data.finishedProducts);
    setLabBases(data.labBases);
    setLabTints(data.labTints);
    setMovements(data.movements);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    let initializedUid: string | null = null;

    const handleSessionUser = async (currentUser: User | null) => {
      if (!mounted) return;
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        if (initializedUid === currentUser.id) return;
        initializedUid = currentUser.id;
        setSeeding(true);
        try {
          await ensureUserWorkspaceAndSeed(currentUser);
        } catch (err) {
          if (mounted) {
            setDbError(err instanceof Error ? err : new Error(String(err)));
          }
        } finally {
          if (mounted) setSeeding(false);
        }
      } else {
        initializedUid = null;
        setFinishedProducts([]);
        setLabBases([]);
        setLabTints([]);
        setMovements([]);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void handleSessionUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || seeding || !isSupabaseConfigured) return;

    const unsubscribe = subscribeInventory(user.id, {
      onFinished: setFinishedProducts,
      onBases: setLabBases,
      onTints: setLabTints,
      onMovements: setMovements,
      onError: (err) => setDbError(err),
    });

    return () => unsubscribe();
  }, [user, seeding]);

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

  if (!isSupabaseConfigured || authLoading || !user || seeding) {
    return <AuthGate loading={authLoading} seeding={seeding} />;
  }

  if (dbError) {
    return (
      <DbErrorNotice
        error={dbError}
        retrying={seeding}
        onRetry={() => {
          setDbError(null);
          setSeeding(true);
          void ensureUserWorkspaceAndSeed(user)
            .then(() => syncAfterMutation(user.id))
            .catch((err) => {
              setDbError(err instanceof Error ? err : new Error(String(err)));
            })
            .finally(() => {
              setSeeding(false);
            });
        }}
        onSignOut={() => {
          setDbError(null);
          if (supabase) void supabase.auth.signOut();
        }}
      />
    );
  }

  const totalFilteredResults =
    filteredFinished.length + filteredBases.length + filteredTints.length;

  const userDisplayLabel =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email ||
    'Operador';

  const handleConfirmStockMovement = async (payload: {
    target: StockTarget;
    action: 'Entrada' | 'Salida' | 'Ajuste';
    amount: number;
    actorProfile: IndustrialSegment;
    reason: string;
  }) => {
    try {
      await adjustStockAndLogToDb(user.id, payload);
      await syncAfterMutation(user.id);
    } catch (err) {
      setDbError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleExecuteMix = async (payload: MixFormulaPayload) => {
    try {
      await executeLabMixInDb(user.id, payload, labBases, labTints);
      await syncAfterMutation(user.id);
    } catch (err) {
      setDbError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSaveFinished = async (item: FinishedProduct, isEdit: boolean) => {
    try {
      await saveFinishedProductToDb(user.id, item, isEdit);
      await syncAfterMutation(user.id);
    } catch (err) {
      setDbError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSaveBase = async (base: LabBaseMaterial, isEdit: boolean) => {
    try {
      await saveLabBaseToDb(user.id, base, isEdit);
      await syncAfterMutation(user.id);
    } catch (err) {
      setDbError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSaveTint = async (tint: LabPureTint, isEdit: boolean) => {
    try {
      await saveLabTintToDb(user.id, tint, isEdit);
      await syncAfterMutation(user.id);
    } catch (err) {
      setDbError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleResetDemo = async () => {
    try {
      await resetCatalogInDb(user.id);
      setFilters(DEFAULT_FILTERS);
      await syncAfterMutation(user.id);
    } catch (err) {
      setDbError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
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

        <div className="space-y-2 border-t border-zinc-200 p-4">
          <div className="px-1 text-xs text-zinc-500 truncate">
            {userDisplayLabel}
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restablecer catálogo base
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Cerrar sesión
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
            <div className="space-y-2 border-t border-zinc-200 p-4">
              <button
                type="button"
                onClick={() => {
                  void handleResetDemo();
                  setMobileNavOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restablecer catálogo base
              </button>
              <button
                type="button"
                onClick={() => {
                  void handleSignOut();
                  setMobileNavOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Cerrar sesión
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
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
