import React from 'react';
import { ArrowUpDown, FlaskConical, Pencil, Plus } from 'lucide-react';
import { LabBaseMaterial, LabPureTint } from '../types/inventory';
import { formatRgb } from '../utils/colorUtils';

interface LabMaterialsPanelProps {
  bases: LabBaseMaterial[];
  tints: LabPureTint[];
  onAdjustBase: (base: LabBaseMaterial) => void;
  onEditBase: (base: LabBaseMaterial) => void;
  onAdjustTint: (tint: LabPureTint) => void;
  onEditTint: (tint: LabPureTint) => void;
  onOpenMixer: () => void;
  onNewLabMaterial: (kind: 'base' | 'tinte') => void;
}

export const LabMaterialsPanel: React.FC<LabMaterialsPanelProps> = ({
  bases,
  tints,
  onAdjustBase,
  onEditBase,
  onAdjustTint,
  onEditTint,
  onOpenMixer,
  onNewLabMaterial,
}) => {
  return (
    <div className="space-y-6">
      {/* Section 1: Bases para Pinturas (Galones) */}
      <section className="rounded-xl border border-zinc-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-900">
              Bases para Pinturas (Galones)
            </h2>
            <p className="text-xs text-zinc-500">
              Stock de laboratorio por tipo de base y categoría para tintometría de mostrador.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNewLabMaterial('base')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nueva base
            </button>
            <button
              type="button"
              onClick={onOpenMixer}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 whitespace-nowrap"
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Preparar fórmula
            </button>
          </div>
        </div>

        {bases.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-zinc-500">
            No se encontraron bases en galones con los filtros actuales.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-600">
                  <th className="py-2.5 pl-5 pr-3 whitespace-nowrap">Base y SKU</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Tipo / Categoría</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Lote</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Nivel de tanque / tarima</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Galones</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Estado</th>
                  <th className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {bases.map((base) => {
                  const ratio = Math.min(
                    100,
                    Math.round((base.stockGallons / base.capacityGallons) * 100)
                  );
                  const isLow = base.stockGallons <= base.minGallons;
                  const isOut = base.stockGallons <= 0;

                  return (
                    <tr key={base.id} className="hover:bg-zinc-50/80">
                      <td className="py-3 pl-5 pr-3">
                        <div className="font-medium text-zinc-900">{base.name}</div>
                        <div className="mt-0.5 text-xs text-zinc-500">
                          <span className="font-mono text-zinc-600">{base.sku}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{base.location}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div className="font-medium text-zinc-800">
                          Base {base.baseType}
                        </div>
                        <div className="text-zinc-500">{base.category}</div>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-zinc-700 whitespace-nowrap">
                        {base.lot}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 w-28 overflow-hidden rounded-full bg-zinc-100">
                            <div
                              className={`h-full rounded-full ${
                                isOut
                                  ? 'bg-red-600'
                                  : isLow
                                    ? 'bg-amber-500'
                                    : 'bg-zinc-700'
                              }`}
                              style={{ width: `${ratio}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs text-zinc-500 tabular-nums">
                            {ratio}%
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-sm font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                        {base.stockGallons.toFixed(1)}{' '}
                        <span className="font-sans text-xs font-normal text-zinc-500">
                          gal
                        </span>
                        <div className="text-[11px] font-normal text-zinc-400">
                          Mín: {base.minGallons} gal
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {isOut ? (
                          <span className="text-xs font-semibold text-red-600">
                            Agotado
                          </span>
                        ) : isLow ? (
                          <span className="text-xs font-semibold text-amber-600">
                            Stock bajo
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-emerald-700">
                            Óptimo
                          </span>
                        )}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onAdjustBase(base)}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                          >
                            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                            Ajustar
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditBase(base)}
                            className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                            aria-label={`Editar ${base.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 2: Tintes Puros (Mililitros) */}
      <section className="rounded-xl border border-zinc-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-900">
              Tintes Puros Concentrados (Mililitros)
            </h2>
            <p className="text-xs text-zinc-500">
              Control volumétrico por cánister en mililitros (ml) con código pigmentario, RGB, HEX y Pantone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNewLabMaterial('tinte')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo tinte puro
          </button>
        </div>

        {tints.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-zinc-500">
            No se encontraron tintes puros que coincidan con el filtro de color o lote.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-600">
                  <th className="py-2.5 pl-5 pr-3 whitespace-nowrap">Tinte y Pigmento</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Color (HEX · RGB · Pantone)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Lote</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Compatibilidad</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Cánister</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Stock (ml)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Estado</th>
                  <th className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {tints.map((tint) => {
                  const pct = Math.min(
                    100,
                    Math.round((tint.stockMl / tint.canisterCapacityMl) * 100)
                  );
                  const isLow = tint.stockMl <= tint.minMl;
                  const isOut = tint.stockMl <= 0;

                  return (
                    <tr key={tint.id} className="hover:bg-zinc-50/80">
                      <td className="py-3 pl-5 pr-3">
                        <div className="font-medium text-zinc-900">{tint.name}</div>
                        <div className="mt-0.5 text-xs text-zinc-500">
                          <span className="font-mono text-zinc-600">{tint.sku}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{tint.pigmentCode}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{tint.location}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-start gap-2.5">
                          <span
                            className="mt-0.5 h-6 w-6 shrink-0 rounded border border-zinc-300"
                            style={{ backgroundColor: tint.color.hex }}
                          />
                          <div className="text-xs">
                            <div className="font-mono text-[11px] text-zinc-700 tabular-nums">
                              {tint.color.hex} · {formatRgb(tint.color.rgb)}
                            </div>
                            <div className="font-mono text-[11px] text-zinc-500">
                              {tint.color.pantone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-zinc-700 whitespace-nowrap">
                        {tint.lot}
                      </td>
                      <td className="px-3 py-3 text-xs text-zinc-600">
                        {tint.compatibleWith.join(' · ')}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-zinc-100">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor:
                                  tint.color.hex === '#FFFFFF'
                                    ? '#A1A1AA'
                                    : tint.color.hex,
                              }}
                            />
                          </div>
                          <span className="font-mono text-xs text-zinc-500 tabular-nums">
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-sm font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                        {tint.stockMl.toLocaleString('es-ES')}{' '}
                        <span className="font-sans text-xs font-normal text-zinc-500">
                          ml
                        </span>
                        <div className="text-[11px] font-normal text-zinc-400">
                          Mín: {tint.minMl.toLocaleString('es-ES')} ml
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {isOut ? (
                          <span className="text-xs font-semibold text-red-600">
                            Agotado
                          </span>
                        ) : isLow ? (
                          <span className="text-xs font-semibold text-amber-600">
                            Stock bajo
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-emerald-700">
                            Óptimo
                          </span>
                        )}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onAdjustTint(tint)}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                          >
                            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                            Ajustar
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditTint(tint)}
                            className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                            aria-label={`Editar ${tint.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
