import React from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  FlaskConical,
  Package,
  Palette,
} from 'lucide-react';
import {
  FINISHED_PRODUCT_TYPES,
  FinishedProduct,
  LabBaseMaterial,
  LabPureTint,
  PAINT_CATEGORY_SUBCATEGORIES,
  PaintCategory,
  PaintSubcategory,
} from '../types/inventory';

interface ParallelOverviewProps {
  finishedProducts: FinishedProduct[];
  labBases: LabBaseMaterial[];
  labTints: LabPureTint[];
  onFilterByType: (type: string) => void;
  onFilterByCategory: (cat: PaintCategory, sub?: PaintSubcategory) => void;
  onAdjustFinished: (item: FinishedProduct) => void;
  onAdjustBase: (base: LabBaseMaterial) => void;
  onAdjustTint: (tint: LabPureTint) => void;
  onNavigateTab: (tab: 'terminados' | 'laboratorio') => void;
  onOpenMixer: () => void;
}

export const ParallelOverview: React.FC<ParallelOverviewProps> = ({
  finishedProducts,
  labBases,
  labTints,
  onFilterByType,
  onFilterByCategory,
  onAdjustFinished,
  onAdjustBase,
  onAdjustTint,
  onNavigateTab,
  onOpenMixer,
}) => {
  const totalFinishedUnits = finishedProducts.reduce((acc, p) => acc + p.stock, 0);
  const lowFinishedCount = finishedProducts.filter((p) => p.stock <= p.minStock).length;

  const totalBaseGallons = labBases.reduce((acc, b) => acc + b.stockGallons, 0);
  const totalTintMl = labTints.reduce((acc, t) => acc + t.stockMl, 0);
  const lowLabCount =
    labBases.filter((b) => b.stockGallons <= b.minGallons).length +
    labTints.filter((t) => t.stockMl <= t.minMl).length;

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Strip: 4 parallel neutral cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="text-xs font-medium text-zinc-500">
            Productos terminados (Tienda)
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-bold text-zinc-900 tabular-nums">
              {totalFinishedUnits.toLocaleString('es-ES')}
            </span>
            <span className="text-xs text-zinc-500 tabular-nums">
              {finishedProducts.length} referencias
            </span>
          </div>
          <div className="mt-2 text-xs text-zinc-600">
            {lowFinishedCount > 0 ? (
              <span className="font-medium text-amber-700">
                {lowFinishedCount} con stock bajo o agotado
              </span>
            ) : (
              <span className="text-emerald-700">Niveles de tienda estables</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="text-xs font-medium text-zinc-500">
            Bases en laboratorio
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-bold text-zinc-900 tabular-nums">
              {totalBaseGallons.toFixed(1)}{' '}
              <span className="text-sm font-medium text-zinc-500">gal</span>
            </span>
            <span className="text-xs text-zinc-500 tabular-nums">
              {labBases.length} líneas de base
            </span>
          </div>
          <div className="mt-2 text-xs text-zinc-600">
            Disponibles para preparación inmediata
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="text-xs font-medium text-zinc-500">
            Tintes puros en dosificador
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-bold text-zinc-900 tabular-nums">
              {totalTintMl.toLocaleString('es-ES')}{' '}
              <span className="text-sm font-medium text-zinc-500">ml</span>
            </span>
            <span className="text-xs text-zinc-500 tabular-nums">
              {labTints.length} pigmentos
            </span>
          </div>
          <div className="mt-2 text-xs text-zinc-600">
            {lowLabCount > 0 ? (
              <span className="font-medium text-amber-700">
                {lowLabCount} alertas en materia prima
              </span>
            ) : (
              <span className="text-emerald-700">Cánisteres abastecidos</span>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4">
          <div>
            <div className="text-xs font-medium text-zinc-500">
              Estación de tintometría
            </div>
            <div className="mt-1 text-sm font-semibold text-zinc-900">
              Descontar base y tintes por fórmula
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMixer}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 whitespace-nowrap"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            Nueva mezcla en laboratorio
          </button>
        </div>
      </div>

      {/* Parallel Split Columns: Productos Terminados vs Materia Prima Laboratorio */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Left Column: Productos Terminados */}
        <section className="flex flex-col rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <Package className="h-4 w-4 text-zinc-700" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-semibold text-zinc-900">
                  Control de Productos Terminados
                </h2>
                <p className="text-xs text-zinc-500">
                  Pinturas listas, lijas, compresores, brochas y solventes
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('terminados')}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900 whitespace-nowrap"
            >
              Ver catálogo
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-px border-b border-zinc-200 bg-zinc-200 sm:grid-cols-5">
            {FINISHED_PRODUCT_TYPES.map((type) => {
              const items = finishedProducts.filter((p) => p.productType === type);
              const total = items.reduce((s, p) => s + p.stock, 0);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onFilterByType(type)}
                  className="bg-white p-3 text-left transition-colors hover:bg-zinc-50"
                >
                  <div className="text-[11px] font-medium text-zinc-500 truncate">
                    {type}
                  </div>
                  <div className="mt-1 font-mono text-base font-semibold text-zinc-900 tabular-nums">
                    {total}
                  </div>
                  <div className="text-[11px] text-zinc-400 tabular-nums">
                    {items.length} ítems
                  </div>
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-zinc-100">
            {finishedProducts.slice(0, 7).map((item) => {
              const isLow = item.stock <= item.minStock;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-zinc-50/80"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.color ? (
                      <span
                        className="h-5 w-5 shrink-0 rounded border border-zinc-300"
                        style={{ backgroundColor: item.color.hex }}
                        title={`${item.color.hex} · ${item.color.pantone}`}
                      />
                    ) : (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-200 bg-zinc-100 text-[10px] font-mono text-zinc-500">
                        IT
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-zinc-900">
                        {item.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                        <span>{item.productType}</span>
                        {item.category && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {item.category} / {item.subcategory}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{item.lot}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isLow ? 'text-amber-700' : 'text-zinc-900'
                        }`}
                      >
                        {item.stock} {item.unit}
                      </div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">
                        Mín {item.minStock}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdjustFinished(item)}
                      className="rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                      title="Ajustar stock"
                      aria-label={`Ajustar stock de ${item.name}`}
                    >
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Materia Prima del Laboratorio */}
        <section className="flex flex-col rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <FlaskConical className="h-4 w-4 text-zinc-700" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-semibold text-zinc-900">
                  Materia Prima de Laboratorio
                </h2>
                <p className="text-xs text-zinc-500">
                  Galones de bases y mililitros de tintes puros en paralelo
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('laboratorio')}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900 whitespace-nowrap"
            >
              Ver laboratorio
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-2.5 text-xs font-semibold text-zinc-700">
            Bases de pintura (Galones)
          </div>
          <div className="divide-y divide-zinc-100">
            {labBases.slice(0, 4).map((base) => {
              const isLow = base.stockGallons <= base.minGallons;
              return (
                <div
                  key={base.id}
                  className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-zinc-50/80"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-zinc-900">
                      {base.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                      <span>{base.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{base.lot}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isLow ? 'text-amber-700' : 'text-zinc-900'
                        }`}
                      >
                        {base.stockGallons.toFixed(1)} gal
                      </div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">
                        Mín {base.minGallons} gal
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdjustBase(base)}
                      className="rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                      title="Ajustar galones"
                      aria-label={`Ajustar galones de ${base.name}`}
                    >
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-y border-zinc-200 bg-zinc-50 px-5 py-2.5 text-xs font-semibold text-zinc-700">
            Tintes puros concentrados (Mililitros)
          </div>
          <div className="divide-y divide-zinc-100">
            {labTints.slice(0, 4).map((tint) => {
              const isLow = tint.stockMl <= tint.minMl;
              return (
                <div
                  key={tint.id}
                  className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-zinc-50/80"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="h-5 w-5 shrink-0 rounded border border-zinc-300"
                      style={{ backgroundColor: tint.color.hex }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-zinc-900">
                        {tint.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                        <span>{tint.color.hex}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tint.color.pantone}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tint.lot}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isLow ? 'text-amber-700' : 'text-zinc-900'
                        }`}
                      >
                        {tint.stockMl.toLocaleString('es-ES')} ml
                      </div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">
                        Mín {tint.minMl.toLocaleString('es-ES')} ml
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdjustTint(tint)}
                      className="rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                      title="Ajustar mililitros"
                      aria-label={`Ajustar mililitros de ${tint.name}`}
                    >
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Paint Category Segmentation Matrix */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-zinc-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-zinc-900">
              Segmentación de Pinturas por Categoría y Línea
            </h2>
          </div>
          <span className="text-xs text-zinc-500">
            Haz clic en cualquier línea para filtrar el inventario
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {(
            ['Arquitectónica', 'Automotriz', 'Industrial'] as PaintCategory[]
          ).map((cat) => {
            const subs = PAINT_CATEGORY_SUBCATEGORIES[cat];
            const catItems = finishedProducts.filter((p) => p.category === cat);
            const catStock = catItems.reduce((s, p) => s + p.stock, 0);

            return (
              <div
                key={cat}
                className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-zinc-50 p-4"
              >
                <div>
                  <div className="flex items-baseline justify-between">
                    <button
                      type="button"
                      onClick={() => onFilterByCategory(cat)}
                      className="font-display text-sm font-semibold text-zinc-900 hover:underline"
                    >
                      {cat}
                    </button>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      {catStock} unid. · {catItems.length} ref.
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {cat === 'Arquitectónica' &&
                      'Líneas residenciales y de obra civil'}
                    {cat === 'Automotriz' &&
                      'Sistemas de repintado, fondos y barnices'}
                    {cat === 'Industrial' &&
                      'Segmentación operativa por canal y despacho'}
                  </p>
                </div>

                <div className="mt-3 divide-y divide-zinc-200/70 rounded-lg border border-zinc-200 bg-white">
                  {subs.map((sub) => {
                    const count = catItems.filter(
                      (p) => p.subcategory === sub || p.industrialChannel === sub
                    ).length;
                    const stockSum = catItems
                      .filter(
                        (p) => p.subcategory === sub || p.industrialChannel === sub
                      )
                      .reduce((s, p) => s + p.stock, 0);

                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => onFilterByCategory(cat, sub)}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-zinc-100/80"
                      >
                        <span className="font-medium text-zinc-800">{sub}</span>
                        <span className="font-mono text-zinc-500 tabular-nums">
                          {stockSum} ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
