import React, { useState } from 'react';
import {
  FinishedProduct,
  LabBaseMaterial,
  LabPureTint,
  PAINT_CATEGORY_SUBCATEGORIES,
  PaintCategory,
  PaintSubcategory,
} from '../types/inventory';
import { FinishedInventoryTable } from './FinishedInventoryTable';

interface CategorySegmentationViewProps {
  finishedProducts: FinishedProduct[];
  labBases: LabBaseMaterial[];
  labTints: LabPureTint[];
  onAdjustFinished: (item: FinishedProduct) => void;
  onEditFinished: (item: FinishedProduct) => void;
  onCreateFinished: () => void;
}

export const CategorySegmentationView: React.FC<CategorySegmentationViewProps> = ({
  finishedProducts,
  labBases,
  labTints,
  onAdjustFinished,
  onEditFinished,
  onCreateFinished,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<PaintCategory>('Arquitectónica');
  const [activeSubcategory, setActiveSubcategory] = useState<
    'todas' | PaintSubcategory
  >('todas');

  const subcategories = PAINT_CATEGORY_SUBCATEGORIES[activeCategory];

  const categoryProducts = finishedProducts.filter((p) => {
    if (p.category !== activeCategory) return false;
    if (activeSubcategory === 'todas') return true;
    return (
      p.subcategory === activeSubcategory ||
      p.industrialChannel === activeSubcategory
    );
  });

  const relatedBases = labBases.filter((b) => b.category === activeCategory);
  const relatedTints = labTints.filter((t) =>
    t.compatibleWith.includes(activeCategory)
  );

  return (
    <div className="space-y-5">
      {/* Category Selector Header */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-900">
              Segmentación Especializada de Pinturas
            </h2>
            <p className="text-xs text-zinc-500">
              Explora líneas terminadas y materia prima compatible por categoría técnica.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100 p-1">
            {(
              ['Arquitectónica', 'Automotriz', 'Industrial'] as PaintCategory[]
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setActiveSubcategory('todas');
                }}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Subcategory Segmented Filter */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={() => setActiveSubcategory('todas')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeSubcategory === 'todas'
                ? 'border-zinc-900 bg-zinc-900 text-white'
                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
            }`}
          >
            Todas en {activeCategory}
          </button>
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setActiveSubcategory(sub)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                activeSubcategory === sub
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Lab Compatibility Summary for the Selected Category */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
            <div className="text-xs font-medium text-zinc-500">
              Bases compatibles en laboratorio ({activeCategory})
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-zinc-900 tabular-nums">
              {relatedBases
                .reduce((acc, b) => acc + b.stockGallons, 0)
                .toFixed(1)}{' '}
              galones · {relatedBases.length} líneas
            </div>
            <div className="mt-1 text-xs text-zinc-500 truncate">
              {relatedBases.map((b) => b.name).join(' · ') || 'Sin bases'}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
            <div className="text-xs font-medium text-zinc-500">
              Tintes puros compatibles ({activeCategory})
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-zinc-900 tabular-nums">
              {relatedTints
                .reduce((acc, t) => acc + t.stockMl, 0)
                .toLocaleString('es-ES')}{' '}
              ml · {relatedTints.length} pigmentos
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {relatedTints.map((t) => (
                <span
                  key={t.id}
                  title={`${t.name} (${t.stockMl} ml)`}
                  className="h-4 w-4 rounded border border-zinc-300"
                  style={{ backgroundColor: t.color.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <FinishedInventoryTable
        products={categoryProducts}
        onAdjustStock={onAdjustFinished}
        onEditProduct={onEditFinished}
        onCreateNew={onCreateFinished}
      />
    </div>
  );
};
