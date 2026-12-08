import React from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Pipette,
  Tag,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import {
  ColorSearchMode,
  FINISHED_PRODUCT_TYPES,
  FinishedProductType,
  INDUSTRIAL_PROFILES,
  IndustrialSegment,
  InventoryTrack,
  LabMaterialType,
  PAINT_CATEGORY_SUBCATEGORIES,
  PaintCategory,
  PaintSubcategory,
  SearchFilterState,
} from '../types/inventory';
import {
  COMMON_PANTONE_PALETTE,
  hexToRgb,
  normalizeHex,
  rgbToHex,
} from '../utils/colorUtils';

interface AdvancedSearchBarProps {
  filters: SearchFilterState;
  onChange: (next: SearchFilterState) => void;
  onReset: () => void;
  availableLots: string[];
  totalResults: number;
}

export const AdvancedSearchBar: React.FC<AdvancedSearchBarProps> = ({
  filters,
  onChange,
  onReset,
  availableLots,
  totalResults,
}) => {
  const update = <K extends keyof SearchFilterState>(
    key: K,
    value: SearchFilterState[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  const handleCategoryChange = (cat: 'todas' | PaintCategory) => {
    onChange({
      ...filters,
      paintCategory: cat,
      paintSubcategory: 'todas',
    });
  };

  const handleColorModeChange = (mode: ColorSearchMode) => {
    onChange({
      ...filters,
      colorMode: mode,
    });
  };

  const activeHexPreview = (() => {
    if (filters.colorMode === 'hex') {
      return normalizeHex(filters.hexQuery) || '#52525B';
    }
    if (filters.colorMode === 'rgb') {
      const r = Number(filters.rgbQuery.r);
      const g = Number(filters.rgbQuery.g);
      const b = Number(filters.rgbQuery.b);
      if (
        filters.rgbQuery.r !== '' &&
        filters.rgbQuery.g !== '' &&
        filters.rgbQuery.b !== '' &&
        !Number.isNaN(r) &&
        !Number.isNaN(g) &&
        !Number.isNaN(b)
      ) {
        return rgbToHex(r, g, b);
      }
    }
    return '#52525B';
  })();

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.track !== 'todos' ||
    filters.productType !== 'todos' ||
    filters.paintCategory !== 'todas' ||
    filters.paintSubcategory !== 'todas' ||
    filters.industrialProfile !== 'todos' ||
    filters.lotQuery.trim() !== '' ||
    filters.colorMode !== 'todos' ||
    filters.onlyLowStock;

  const subcategoryOptions: PaintSubcategory[] =
    filters.paintCategory === 'todas'
      ? [
          ...PAINT_CATEGORY_SUBCATEGORIES.Arquitectónica,
          ...PAINT_CATEGORY_SUBCATEGORIES.Automotriz,
          ...PAINT_CATEGORY_SUBCATEGORIES.Industrial,
        ]
      : PAINT_CATEGORY_SUBCATEGORIES[filters.paintCategory];

  return (
    <section
      aria-label="Buscador interno avanzado"
      className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5"
    >
      {/* Top Row: Main Search Input + Quick Track Segmented Control + Reset */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => update('query', e.target.value)}
            placeholder="Buscar por nombre, SKU, marca, pigmento, lote o descripción..."
            className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => update('query', '')}
              aria-label="Limpiar texto de búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Track Segmented Control */}
          <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-100 p-1">
            {(
              [
                { value: 'todos', label: 'Todo' },
                { value: 'terminados', label: 'Terminados' },
                { value: 'laboratorio', label: 'Laboratorio' },
              ] as { value: 'todos' | InventoryTrack; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update('track', opt.value)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filters.track === opt.value
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => update('onlyLowStock', !filters.onlyLowStock)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              filters.onlyLowStock
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Stock bajo
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100 px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-200 whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Limpiar ({totalResults})
            </button>
          )}
        </div>
      </div>

      {/* Second Row: Product Type, Category, Subcategory, Lot, Industrial Profile */}
      <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label
            htmlFor="filter-product-type"
            className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-600"
          >
            <Layers className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            Tipo de producto
          </label>
          <select
            id="filter-product-type"
            value={filters.productType}
            onChange={(e) =>
              update(
                'productType',
                e.target.value as 'todos' | FinishedProductType | LabMaterialType
              )
            }
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-800 focus:border-zinc-500 focus:bg-white focus:outline-none"
          >
            <option value="todos">Todos los tipos</option>
            <optgroup label="Productos Terminados">
              {FINISHED_PRODUCT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </optgroup>
            <optgroup label="Materia Prima Laboratorio">
              <option value="Base">Bases (Galones)</option>
              <option value="Tinte puro">Tintes puros (ml)</option>
            </optgroup>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-paint-category"
            className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-600"
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-zinc-400"
              aria-hidden="true"
            />
            Categoría de pintura
          </label>
          <select
            id="filter-paint-category"
            value={filters.paintCategory}
            onChange={(e) =>
              handleCategoryChange(e.target.value as 'todas' | PaintCategory)
            }
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-800 focus:border-zinc-500 focus:bg-white focus:outline-none"
          >
            <option value="todas">Todas las categorías</option>
            <option value="Arquitectónica">Arquitectónica</option>
            <option value="Automotriz">Automotriz</option>
            <option value="Industrial">Industrial</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-paint-subcategory"
            className="mb-1 block text-xs font-medium text-zinc-600"
          >
            Subcategoría / Línea
          </label>
          <select
            id="filter-paint-subcategory"
            value={filters.paintSubcategory}
            onChange={(e) =>
              update(
                'paintSubcategory',
                e.target.value as 'todas' | PaintSubcategory
              )
            }
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-800 focus:border-zinc-500 focus:bg-white focus:outline-none"
          >
            <option value="todas">Todas las líneas</option>
            {subcategoryOptions.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-industrial-profile"
            className="mb-1 block text-xs font-medium text-zinc-600"
          >
            Segmento Industrial
          </label>
          <select
            id="filter-industrial-profile"
            value={filters.industrialProfile}
            onChange={(e) =>
              update(
                'industrialProfile',
                e.target.value as 'todos' | IndustrialSegment
              )
            }
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-800 focus:border-zinc-500 focus:bg-white focus:outline-none"
          >
            <option value="todos">Todos los perfiles</option>
            {INDUSTRIAL_PROFILES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-lot"
            className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-600"
          >
            <Tag className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            Lote de fabricación
          </label>
          <input
            id="filter-lot"
            type="text"
            list="lot-suggestions"
            value={filters.lotQuery}
            onChange={(e) => update('lotQuery', e.target.value)}
            placeholder="Ej. LOT-2026-ARQ"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 font-mono text-xs text-zinc-800 placeholder:font-sans placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:outline-none"
          />
          <datalist id="lot-suggestions">
            {availableLots.map((lot) => (
              <option key={lot} value={lot} />
            ))}
          </datalist>
        </div>
      </div>

      {/* Third Row: Dedicated Color Search divided by RGB | HEX | Pantone */}
      <div className="mt-3.5 flex flex-col gap-3 border-t border-zinc-100 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-700">
            <Pipette className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            <span>Buscador de color:</span>
          </div>

          <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-100 p-0.5">
            {(
              [
                { id: 'todos', label: 'Sin filtro' },
                { id: 'hex', label: 'HEX' },
                { id: 'rgb', label: 'RGB' },
                { id: 'pantone', label: 'Pantone' },
              ] as { id: ColorSearchMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleColorModeChange(m.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filters.colorMode === m.id
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {filters.colorMode === 'hex' && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Selector visual HEX"
                value={activeHexPreview}
                onChange={(e) => {
                  const hex = e.target.value.toUpperCase();
                  const rgb = hexToRgb(hex);
                  onChange({
                    ...filters,
                    hexQuery: hex,
                    rgbQuery: rgb
                      ? { r: String(rgb.r), g: String(rgb.g), b: String(rgb.b) }
                      : filters.rgbQuery,
                  });
                }}
                className="h-8 w-8 cursor-pointer rounded border border-zinc-300 bg-white p-0.5"
              />
              <input
                type="text"
                value={filters.hexQuery}
                onChange={(e) => update('hexQuery', e.target.value)}
                placeholder="#0032A0"
                aria-label="Código HEX"
                className="h-8 w-28 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 font-mono text-xs text-zinc-900 focus:border-zinc-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="hex-tolerance"
                className="text-xs text-zinc-500 whitespace-nowrap"
              >
                Tolerancia Δ:
              </label>
              <input
                id="hex-tolerance"
                type="range"
                min={0}
                max={160}
                step={5}
                value={filters.colorTolerance}
                onChange={(e) =>
                  update('colorTolerance', Number(e.target.value))
                }
                className="w-24 accent-zinc-800"
              />
              <span className="w-8 font-mono text-xs text-zinc-700 tabular-nums">
                {filters.colorTolerance}
              </span>
            </div>
          </div>
        )}

        {filters.colorMode === 'rgb' && (
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="h-7 w-7 rounded border border-zinc-300 shrink-0"
              style={{ backgroundColor: activeHexPreview }}
              title={`Vista previa ${activeHexPreview}`}
            />
            <div className="flex items-center gap-1.5">
              {(['r', 'g', 'b'] as const).map((channel) => (
                <div key={channel} className="flex items-center gap-1">
                  <span className="font-mono text-xs font-semibold uppercase text-zinc-500">
                    {channel}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={255}
                    value={filters.rgbQuery[channel]}
                    onChange={(e) =>
                      update('rgbQuery', {
                        ...filters.rgbQuery,
                        [channel]: e.target.value,
                      })
                    }
                    placeholder="0-255"
                    aria-label={`Canal ${channel.toUpperCase()}`}
                    className="h-8 w-16 rounded-lg border border-zinc-200 bg-zinc-50 px-2 font-mono text-xs text-zinc-900 tabular-nums focus:border-zinc-500 focus:bg-white focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="rgb-tolerance"
                className="text-xs text-zinc-500 whitespace-nowrap"
              >
                Tolerancia Δ:
              </label>
              <input
                id="rgb-tolerance"
                type="range"
                min={0}
                max={160}
                step={5}
                value={filters.colorTolerance}
                onChange={(e) =>
                  update('colorTolerance', Number(e.target.value))
                }
                className="w-24 accent-zinc-800"
              />
              <span className="w-8 font-mono text-xs text-zinc-700 tabular-nums">
                {filters.colorTolerance}
              </span>
            </div>
          </div>
        )}

        {filters.colorMode === 'pantone' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={filters.pantoneQuery}
              onChange={(e) => update('pantoneQuery', e.target.value)}
              placeholder="Ej. PANTONE 286 C, 185 C..."
              aria-label="Código o nombre Pantone"
              className="h-8 w-52 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 font-mono text-xs text-zinc-900 placeholder:font-sans focus:border-zinc-500 focus:bg-white focus:outline-none"
            />
            <div className="flex items-center gap-1">
              {COMMON_PANTONE_PALETTE.slice(0, 6).map((p) => (
                <button
                  key={p.pantone}
                  type="button"
                  title={`${p.pantone} · ${p.name}`}
                  onClick={() => update('pantoneQuery', p.pantone)}
                  className={`h-6 w-6 rounded border transition-transform hover:scale-105 ${
                    filters.pantoneQuery === p.pantone
                      ? 'border-zinc-900 ring-2 ring-zinc-900/20'
                      : 'border-zinc-300'
                  }`}
                  style={{ backgroundColor: p.hex }}
                />
              ))}
            </div>
          </div>
        )}

        {filters.colorMode === 'todos' && (
          <p className="text-xs text-zinc-500">
            Filtra pinturas y tintes por coincidencia exacta o proximidad en{' '}
            <span className="font-mono text-zinc-700">RGB</span>,{' '}
            <span className="font-mono text-zinc-700">HEX</span> o código{' '}
            <span className="font-mono text-zinc-700">Pantone</span>.
          </p>
        )}
      </div>
    </section>
  );
};
