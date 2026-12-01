import React, { useState } from 'react';
import { FlaskConical, Plus, Trash2, X } from 'lucide-react';
import {
  ColorSpec,
  INDUSTRIAL_PROFILES,
  IndustrialSegment,
  LabBaseMaterial,
  LabPureTint,
  PAINT_CATEGORY_SUBCATEGORIES,
  PaintCategory,
  PaintSubcategory,
} from '../types/inventory';
import { hexToRgb, normalizeHex, rgbToHex } from '../utils/colorUtils';

interface TintLine {
  tintId: string;
  ml: number;
}

export interface MixFormulaPayload {
  baseId: string;
  gallons: number;
  tints: TintLine[];
  category: PaintCategory;
  subcategory: PaintSubcategory;
  industrialChannel: IndustrialSegment;
  color: ColorSpec;
  lot: string;
  productName: string;
  registerFinished: boolean;
  pricePerGallon: number;
}

interface TintingMixerModalProps {
  isOpen: boolean;
  bases: LabBaseMaterial[];
  tints: LabPureTint[];
  onClose: () => void;
  onExecuteMix: (payload: MixFormulaPayload) => void;
}

export const TintingMixerModal: React.FC<TintingMixerModalProps> = ({
  isOpen,
  bases,
  tints,
  onClose,
  onExecuteMix,
}) => {
  const [category, setCategory] = useState<PaintCategory>('Arquitectónica');
  const [subcategory, setSubcategory] = useState<PaintSubcategory>('Caucho');
  const [industrialChannel, setIndustrialChannel] =
    useState<IndustrialSegment>('Coloristas de mostrador');
  const [baseId, setBaseId] = useState<string>(bases[0]?.id || '');
  const [gallons, setGallons] = useState<number>(1);
  const [tintLines, setTintLines] = useState<TintLine[]>(
    tints[2] ? [{ tintId: tints[2].id, ml: 35 }] : []
  );

  const [colorName, setColorName] = useState('Gris Neutro Personalizado');
  const [hex, setHex] = useState('#71717A');
  const [pantone, setPantone] = useState('PANTONE Cool Gray 9 C');
  const [lot, setLot] = useState(
    `LOT-MIX-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`
  );
  const [registerFinished, setRegisterFinished] = useState(true);
  const [pricePerGallon, setPricePerGallon] = useState(48.5);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const selectedBase = bases.find((b) => b.id === baseId) || bases[0];
  const rgb = hexToRgb(hex) || { r: 113, g: 113, b: 122 };

  const handleCategoryChange = (nextCat: PaintCategory) => {
    setCategory(nextCat);
    setSubcategory(PAINT_CATEGORY_SUBCATEGORIES[nextCat][0]);
    const matchingBase = bases.find((b) => b.category === nextCat);
    if (matchingBase) setBaseId(matchingBase.id);
  };

  const addTintLine = () => {
    const unused = tints.find(
      (t) => !tintLines.some((line) => line.tintId === t.id)
    );
    const target = unused || tints[0];
    if (!target) return;
    setTintLines([...tintLines, { tintId: target.id, ml: 15 }]);
  };

  const removeTintLine = (idx: number) => {
    setTintLines(tintLines.filter((_, i) => i !== idx));
  };

  const updateTintLine = (idx: number, patch: Partial<TintLine>) => {
    setTintLines(
      tintLines.map((line, i) => (i === idx ? { ...line, ...patch } : line))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedBase) {
      setErrorMsg('Selecciona una base de laboratorio disponible.');
      return;
    }
    if (gallons <= 0 || gallons > selectedBase.stockGallons) {
      setErrorMsg(
        `Cantidad de base inválida. Disponible: ${selectedBase.stockGallons.toFixed(1)} gal.`
      );
      return;
    }

    for (const line of tintLines) {
      const tintObj = tints.find((t) => t.id === line.tintId);
      if (!tintObj) continue;
      if (line.ml <= 0 || line.ml > tintObj.stockMl) {
        setErrorMsg(
          `Stock insuficiente de ${tintObj.name} (disponible: ${tintObj.stockMl} ml).`
        );
        return;
      }
    }

    const normHex = normalizeHex(hex) || '#71717A';
    const finalRgb = hexToRgb(normHex) || { r: 113, g: 113, b: 122 };

    onExecuteMix({
      baseId: selectedBase.id,
      gallons,
      tints: tintLines.filter((l) => l.ml > 0),
      category,
      subcategory,
      industrialChannel,
      color: {
        name: colorName.trim() || 'Color Personalizado',
        hex: normHex,
        rgb: finalRgb,
        pantone: pantone.trim() || 'PANTONE Custom',
      },
      lot: lot.trim() || 'LOT-MIX-001',
      productName: `${subcategory} Preparado ${colorName.trim() || normHex}`,
      registerFinished,
      pricePerGallon,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mixer-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-zinc-700" aria-hidden="true" />
            <div>
              <h2
                id="mixer-title"
                className="font-display text-base font-semibold text-zinc-900"
              >
                Laboratorio de Tintometría y Preparación
              </h2>
              <p className="text-xs text-zinc-500">
                Descuenta galones de base y mililitros de tintes puros en paralelo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as PaintCategory)
                }
                className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900 focus:border-zinc-500 focus:bg-white focus:outline-none"
              >
                <option value="Arquitectónica">Arquitectónica</option>
                <option value="Automotriz">Automotriz</option>
                <option value="Industrial">Industrial</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Subcategoría
              </label>
              <select
                value={subcategory}
                onChange={(e) =>
                  setSubcategory(e.target.value as PaintSubcategory)
                }
                className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900 focus:border-zinc-500 focus:bg-white focus:outline-none"
              >
                {PAINT_CATEGORY_SUBCATEGORIES[category].map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Solicitante / Perfil
              </label>
              <select
                value={industrialChannel}
                onChange={(e) =>
                  setIndustrialChannel(e.target.value as IndustrialSegment)
                }
                className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900 focus:border-zinc-500 focus:bg-white focus:outline-none"
              >
                {INDUSTRIAL_PROFILES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Base de pintura (Galones)
                </label>
                <select
                  value={selectedBase?.id || ''}
                  onChange={(e) => setBaseId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
                >
                  {bases.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.stockGallons.toFixed(1)} gal disp.)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Galones a preparar
                </label>
                <input
                  type="number"
                  min={0.25}
                  step={0.25}
                  value={gallons}
                  onChange={(e) => setGallons(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-900 tabular-nums focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-800">
                Dosificación de tintes puros (ml)
              </span>
              <button
                type="button"
                onClick={addTintLine}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar tinte
              </button>
            </div>

            {tintLines.length === 0 ? (
              <p className="rounded-lg border border-dashed border-zinc-200 py-4 text-center text-xs text-zinc-500">
                Sin tintes agregados (solo base sin pigmentación).
              </p>
            ) : (
              <div className="space-y-2">
                {tintLines.map((line, idx) => {
                  const currentTint = tints.find((t) => t.id === line.tintId);
                  return (
                    <div
                      key={`${line.tintId}-${idx}`}
                      className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-white p-2"
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded border border-zinc-300"
                        style={{
                          backgroundColor: currentTint?.color.hex || '#D4D4D8',
                        }}
                      />
                      <select
                        value={line.tintId}
                        onChange={(e) =>
                          updateTintLine(idx, { tintId: e.target.value })
                        }
                        className="h-8 flex-1 min-w-[180px] rounded border border-zinc-200 bg-white px-2 text-xs text-zinc-900"
                      >
                        {tints.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.stockMl} ml disp.)
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={line.ml}
                          onChange={(e) =>
                            updateTintLine(idx, { ml: Number(e.target.value) })
                          }
                          className="h-8 w-20 rounded border border-zinc-200 px-2 font-mono text-xs text-zinc-900 tabular-nums"
                        />
                        <span className="text-xs text-zinc-500">ml</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTintLine(idx)}
                        className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Quitar tinte"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Nombre del color resultante
              </label>
              <input
                type="text"
                value={colorName}
                onChange={(e) => setColorName(e.target.value)}
                required
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Código Pantone
              </label>
              <input
                type="text"
                value={pantone}
                onChange={(e) => setPantone(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Color HEX y muestra
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={normalizeHex(hex) || '#71717A'}
                  onChange={(e) => setHex(e.target.value.toUpperCase())}
                  className="h-9 w-10 cursor-pointer rounded border border-zinc-200 bg-white p-0.5"
                />
                <input
                  type="text"
                  value={hex}
                  onChange={(e) => setHex(e.target.value)}
                  className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                RGB sincronizado
              </label>
              <div className="flex items-center gap-1.5">
                {(['r', 'g', 'b'] as const).map((ch) => (
                  <input
                    key={ch}
                    type="number"
                    min={0}
                    max={255}
                    value={rgb[ch]}
                    onChange={(e) => {
                      const next = { ...rgb, [ch]: Number(e.target.value) };
                      setHex(rgbToHex(next.r, next.g, next.b));
                    }}
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 tabular-nums focus:border-zinc-500 focus:outline-none"
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Lote asignado
              </label>
              <input
                type="text"
                value={lot}
                onChange={(e) => setLot(e.target.value)}
                required
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Precio unitario ($ / gal)
              </label>
              <input
                type="number"
                min={1}
                step={0.5}
                value={pricePerGallon}
                onChange={(e) => setPricePerGallon(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-900 tabular-nums focus:border-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={registerFinished}
              onChange={(e) => setRegisterFinished(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
            />
            Ingresar lote preparado al catálogo de Productos Terminados (Pinturas listas)
          </label>

          <div className="flex items-center justify-end gap-2 border-t border-zinc-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              Ejecutar fórmula y actualizar stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
