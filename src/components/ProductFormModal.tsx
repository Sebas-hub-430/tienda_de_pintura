import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  FINISHED_PRODUCT_TYPES,
  FinishedProduct,
  FinishedProductType,
  INDUSTRIAL_PROFILES,
  IndustrialSegment,
  LabBaseMaterial,
  LabPureTint,
  PAINT_CATEGORY_SUBCATEGORIES,
  PaintCategory,
  PaintSubcategory,
} from '../types/inventory';
import { hexToRgb, normalizeHex, rgbToHex } from '../utils/colorUtils';

export type FormModalMode =
  | { kind: 'finished'; editing?: FinishedProduct }
  | { kind: 'base'; editing?: LabBaseMaterial }
  | { kind: 'tinte'; editing?: LabPureTint }
  | null;

interface ProductFormModalProps {
  mode: FormModalMode;
  onClose: () => void;
  onSaveFinished: (item: FinishedProduct, isEdit: boolean) => void;
  onSaveBase: (base: LabBaseMaterial, isEdit: boolean) => void;
  onSaveTint: (tint: LabPureTint, isEdit: boolean) => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  mode,
  onClose,
  onSaveFinished,
  onSaveBase,
  onSaveTint,
}) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [lot, setLot] = useState('');
  const [location, setLocation] = useState('');

  const [brand, setBrand] = useState('PINTURE´S Pro');
  const [productType, setProductType] =
    useState<FinishedProductType>('Pinturas listas');
  const [category, setCategory] = useState<PaintCategory>('Arquitectónica');
  const [subcategory, setSubcategory] = useState<PaintSubcategory>('Caucho');
  const [industrialChannel, setIndustrialChannel] =
    useState<IndustrialSegment>('Clientes');
  const [hasColor, setHasColor] = useState(true);
  const [colorName, setColorName] = useState('Gris Neutro');
  const [hex, setHex] = useState('#71717A');
  const [pantone, setPantone] = useState('PANTONE Cool Gray 9 C');
  const [unit, setUnit] = useState<FinishedProduct['unit']>('galones');
  const [stock, setStock] = useState<number>(10);
  const [minStock, setMinStock] = useState<number>(5);
  const [price, setPrice] = useState<number>(40);

  const [baseType, setBaseType] =
    useState<LabBaseMaterial['baseType']>('Pastel');
  const [capacityGallons, setCapacityGallons] = useState<number>(60);

  const [pigmentCode, setPigmentCode] = useState('PB15:3 · Ftalo');
  const [canisterCapacityMl, setCanisterCapacityMl] = useState<number>(4000);
  const [compatibleWith, setCompatibleWith] = useState<PaintCategory[]>([
    'Arquitectónica',
    'Automotriz',
    'Industrial',
  ]);

  useEffect(() => {
    if (!mode) return;
    if (mode.kind === 'finished') {
      const ed = mode.editing;
      if (ed) {
        setName(ed.name);
        setSku(ed.sku);
        setLot(ed.lot);
        setLocation(ed.location);
        setBrand(ed.brand);
        setProductType(ed.productType);
        setCategory(ed.category || 'Arquitectónica');
        setSubcategory(ed.subcategory || 'Caucho');
        setIndustrialChannel(ed.industrialChannel || 'Clientes');
        setHasColor(Boolean(ed.color));
        setColorName(ed.color?.name || '');
        setHex(ed.color?.hex || '#71717A');
        setPantone(ed.color?.pantone || 'PANTONE Cool Gray 9 C');
        setUnit(ed.unit);
        setStock(ed.stock);
        setMinStock(ed.minStock);
        setPrice(ed.price);
      } else {
        setName('');
        setSku(`PT-${Math.floor(100 + Math.random() * 899)}`);
        setLot(`LOT-2026-${Math.floor(100 + Math.random() * 899)}`);
        setLocation('Pasillo A · Estante 01');
        setBrand('PINTURE´S Pro');
        setProductType('Pinturas listas');
        setCategory('Arquitectónica');
        setSubcategory('Caucho');
        setHasColor(true);
        setColorName('Gris Perla');
        setHex('#D4D7DC');
        setPantone('PANTONE Cool Gray 2 C');
        setUnit('galones');
        setStock(12);
        setMinStock(5);
        setPrice(42);
      }
    } else if (mode.kind === 'base') {
      const ed = mode.editing;
      if (ed) {
        setName(ed.name);
        setSku(ed.sku);
        setLot(ed.lot);
        setLocation(ed.location);
        setBaseType(ed.baseType);
        setCategory(ed.category);
        setStock(ed.stockGallons);
        setMinStock(ed.minGallons);
        setCapacityGallons(ed.capacityGallons);
      } else {
        setName('');
        setSku(`LAB-BAS-${Math.floor(10 + Math.random() * 89)}`);
        setLot(`LOT-LAB-B${Math.floor(10 + Math.random() * 89)}`);
        setLocation('Laboratorio · Tarima B-1');
        setBaseType('Pastel');
        setCategory('Arquitectónica');
        setStock(25);
        setMinStock(10);
        setCapacityGallons(60);
      }
    } else if (mode.kind === 'tinte') {
      const ed = mode.editing;
      if (ed) {
        setName(ed.name);
        setSku(ed.sku);
        setLot(ed.lot);
        setLocation(ed.location);
        setPigmentCode(ed.pigmentCode);
        setColorName(ed.color.name);
        setHex(ed.color.hex);
        setPantone(ed.color.pantone);
        setStock(ed.stockMl);
        setMinStock(ed.minMl);
        setCanisterCapacityMl(ed.canisterCapacityMl);
        setCompatibleWith(ed.compatibleWith);
      } else {
        setName('');
        setSku(`LAB-TNT-${Math.floor(10 + Math.random() * 89)}`);
        setLot(`LOT-TNT-${Math.floor(10 + Math.random() * 89)}`);
        setLocation('Dosificador · Cánister 10');
        setPigmentCode('PB15 · Ftalo');
        setColorName('Azul Cobalto');
        setHex('#0047AB');
        setPantone('PANTONE 286 C');
        setStock(2000);
        setMinStock(800);
        setCanisterCapacityMl(4000);
        setCompatibleWith(['Arquitectónica', 'Automotriz', 'Industrial']);
      }
    }
  }, [mode]);

  if (!mode) return null;

  const rgb = hexToRgb(hex) || { r: 113, g: 113, b: 122 };
  const nowIso = new Date().toISOString();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normHex = normalizeHex(hex) || '#71717A';
    const finalRgb = hexToRgb(normHex) || { r: 113, g: 113, b: 122 };

    if (mode.kind === 'finished') {
      const isPaint = productType === 'Pinturas listas';
      const item: FinishedProduct = {
        id: mode.editing?.id || `fp-${Date.now()}`,
        sku: sku.trim(),
        name: name.trim(),
        brand: brand.trim(),
        productType,
        category: isPaint ? category : undefined,
        subcategory: isPaint ? subcategory : undefined,
        industrialChannel:
          isPaint && category === 'Industrial'
            ? (subcategory as IndustrialSegment)
            : isPaint
              ? industrialChannel
              : undefined,
        color:
          isPaint || hasColor
            ? {
                name: colorName.trim() || 'Color Estándar',
                hex: normHex,
                rgb: finalRgb,
                pantone: pantone.trim() || 'PANTONE N/A',
              }
            : undefined,
        lot: lot.trim(),
        unit,
        stock,
        minStock,
        price,
        location: location.trim(),
        updatedAt: nowIso,
      };
      onSaveFinished(item, Boolean(mode.editing));
    } else if (mode.kind === 'base') {
      const base: LabBaseMaterial = {
        id: mode.editing?.id || `lb-${Date.now()}`,
        sku: sku.trim(),
        name: name.trim(),
        baseType,
        category,
        lot: lot.trim(),
        stockGallons: stock,
        minGallons: minStock,
        capacityGallons,
        location: location.trim(),
        updatedAt: nowIso,
      };
      onSaveBase(base, Boolean(mode.editing));
    } else {
      const tint: LabPureTint = {
        id: mode.editing?.id || `lt-${Date.now()}`,
        sku: sku.trim(),
        name: name.trim(),
        pigmentCode: pigmentCode.trim(),
        color: {
          name: colorName.trim() || name.trim(),
          hex: normHex,
          rgb: finalRgb,
          pantone: pantone.trim() || 'PANTONE N/A',
        },
        lot: lot.trim(),
        stockMl: stock,
        minMl: minStock,
        canisterCapacityMl,
        compatibleWith,
        location: location.trim(),
        updatedAt: nowIso,
      };
      onSaveTint(tint, Boolean(mode.editing));
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-zinc-900">
            {mode.editing ? 'Editar registro' : 'Nuevo registro'}:{' '}
            {mode.kind === 'finished'
              ? 'Producto Terminado'
              : mode.kind === 'base'
                ? 'Base de Laboratorio (Galones)'
                : 'Tinte Puro (Mililitros)'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Nombre del producto o material
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Esmalte Poliuretano 2K Azul"
                className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                SKU
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-200 px-3 font-mono text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Lote
              </label>
              <input
                type="text"
                required
                value={lot}
                onChange={(e) => setLot(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-200 px-3 font-mono text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
              />
            </div>
          </div>

          {mode.kind === 'finished' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Tipo de producto
                  </label>
                  <select
                    value={productType}
                    onChange={(e) => {
                      const val = e.target.value as FinishedProductType;
                      setProductType(val);
                      if (val !== 'Pinturas listas') setHasColor(false);
                      else setHasColor(true);
                    }}
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900"
                  >
                    {FINISHED_PRODUCT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Marca
                  </label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-xs text-zinc-900"
                  />
                </div>
              </div>

              {productType === 'Pinturas listas' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Categoría
                    </label>
                    <select
                      value={category}
                      onChange={(e) => {
                        const c = e.target.value as PaintCategory;
                        setCategory(c);
                        setSubcategory(PAINT_CATEGORY_SUBCATEGORIES[c][0]);
                      }}
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900"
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
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900"
                    >
                      {PAINT_CATEGORY_SUBCATEGORIES[category].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Canal / Perfil
                    </label>
                    <select
                      value={industrialChannel}
                      onChange={(e) =>
                        setIndustrialChannel(e.target.value as IndustrialSegment)
                      }
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900"
                    >
                      {INDUSTRIAL_PROFILES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </>
          )}

          {mode.kind === 'base' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Tipo de base
                </label>
                <select
                  value={baseType}
                  onChange={(e) =>
                    setBaseType(e.target.value as LabBaseMaterial['baseType'])
                  }
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900"
                >
                  <option value="Pastel">Pastel</option>
                  <option value="Media">Media</option>
                  <option value="Profunda">Profunda</option>
                  <option value="Neutra / Clear">Neutra / Clear</option>
                  <option value="Poliéster Automotriz">
                    Poliéster Automotriz
                  </option>
                  <option value="Epóxica Industrial">Epóxica Industrial</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Categoría destino
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PaintCategory)}
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs text-zinc-900"
                >
                  <option value="Arquitectónica">Arquitectónica</option>
                  <option value="Automotriz">Automotriz</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
            </div>
          )}

          {mode.kind === 'tinte' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Código pigmentario
              </label>
              <input
                type="text"
                required
                value={pigmentCode}
                onChange={(e) => setPigmentCode(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-200 px-3 font-mono text-xs text-zinc-900"
              />
            </div>
          )}

          {(mode.kind === 'tinte' ||
            (mode.kind === 'finished' &&
              (productType === 'Pinturas listas' || hasColor))) && (
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Nombre del color
                </label>
                <input
                  type="text"
                  value={colorName}
                  onChange={(e) => setColorName(e.target.value)}
                  className="h-8 w-full rounded border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Pantone
                </label>
                <input
                  type="text"
                  value={pantone}
                  onChange={(e) => setPantone(e.target.value)}
                  className="h-8 w-full rounded border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  HEX
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={normalizeHex(hex) || '#71717A'}
                    onChange={(e) => setHex(e.target.value.toUpperCase())}
                    className="h-8 w-8 cursor-pointer rounded border border-zinc-200 bg-white p-0.5"
                  />
                  <input
                    type="text"
                    value={hex}
                    onChange={(e) => setHex(e.target.value)}
                    className="h-8 flex-1 rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  RGB (R · G · B)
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
                      className="h-8 w-full rounded border border-zinc-200 bg-white px-2 font-mono text-xs text-zinc-900 tabular-nums"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Stock (
                {mode.kind === 'base'
                  ? 'gal'
                  : mode.kind === 'tinte'
                    ? 'ml'
                    : unit}
                )
              </label>
              <input
                type="number"
                min={0}
                step={mode.kind === 'base' ? 0.5 : 1}
                required
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-zinc-200 px-2.5 font-mono text-xs text-zinc-900 tabular-nums"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Stock mínimo
              </label>
              <input
                type="number"
                min={0}
                required
                value={minStock}
                onChange={(e) => setMinStock(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-zinc-200 px-2.5 font-mono text-xs text-zinc-900 tabular-nums"
              />
            </div>

            {mode.kind === 'finished' ? (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Unidad
                  </label>
                  <select
                    value={unit}
                    onChange={(e) =>
                      setUnit(e.target.value as FinishedProduct['unit'])
                    }
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2 text-xs text-zinc-900"
                  >
                    <option value="galones">galones</option>
                    <option value="cuartos">cuartos</option>
                    <option value="litros">litros</option>
                    <option value="unidades">unidades</option>
                    <option value="pliegos">pliegos</option>
                    <option value="kits">kits</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Precio ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-zinc-200 px-2.5 font-mono text-xs text-zinc-900 tabular-nums"
                  />
                </div>
              </>
            ) : mode.kind === 'base' ? (
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Capacidad máxima (gal)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={capacityGallons}
                  onChange={(e) => setCapacityGallons(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-zinc-200 px-2.5 font-mono text-xs text-zinc-900 tabular-nums"
                />
              </div>
            ) : (
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Capacidad cánister (ml)
                </label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  required
                  value={canisterCapacityMl}
                  onChange={(e) =>
                    setCanisterCapacityMl(Number(e.target.value))
                  }
                  className="h-9 w-full rounded-lg border border-zinc-200 px-2.5 font-mono text-xs text-zinc-900 tabular-nums"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Ubicación en tienda o laboratorio
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 px-3 text-xs text-zinc-900"
            />
          </div>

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
              {mode.editing ? 'Guardar cambios' : 'Registrar en inventario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
