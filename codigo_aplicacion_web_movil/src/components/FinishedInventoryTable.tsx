import React from 'react';
import { ArrowUpDown, Pencil, Plus } from 'lucide-react';
import { FinishedProduct } from '../types/inventory';
import { formatRgb } from '../utils/colorUtils';

interface FinishedInventoryTableProps {
  products: FinishedProduct[];
  onAdjustStock: (product: FinishedProduct) => void;
  onEditProduct: (product: FinishedProduct) => void;
  onCreateNew: () => void;
}

export const FinishedInventoryTable: React.FC<FinishedInventoryTableProps> = ({
  products,
  onAdjustStock,
  onEditProduct,
  onCreateNew,
}) => {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white px-6 py-14 text-center">
        <p className="font-display text-base font-semibold text-zinc-900">
          Sin productos terminados que coincidan con los filtros
        </p>
        <p className="mt-1 max-w-md text-sm text-zinc-500">
          Ajusta el buscador por tipo, lote o tolerancia de color RGB/HEX/Pantone, o registra un nuevo producto en tienda.
        </p>
        <button
          type="button"
          onClick={onCreateNew}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo producto terminado
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-600">
              <th className="py-3 pl-4 pr-3 whitespace-nowrap">Producto y SKU</th>
              <th className="px-3 py-3 whitespace-nowrap">Clasificación</th>
              <th className="px-3 py-3 whitespace-nowrap">Color (HEX · RGB · Pantone)</th>
              <th className="px-3 py-3 whitespace-nowrap">Lote</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Stock actual</th>
              <th className="px-3 py-3 whitespace-nowrap">Estado</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">Precio</th>
              <th className="py-3 pl-3 pr-4 text-right whitespace-nowrap">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {products.map((item) => {
              const isOut = item.stock <= 0;
              const isLow = item.stock > 0 && item.stock <= item.minStock;

              return (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-zinc-50/80"
                >
                  <td className="py-3 pl-4 pr-3 align-top">
                    <div className="font-medium text-zinc-900">{item.name}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                      <span className="font-mono text-zinc-600">{item.sku}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.location}</span>
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top">
                    <div className="text-xs font-medium text-zinc-800 whitespace-nowrap">
                      {item.productType}
                    </div>
                    {item.category && (
                      <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-zinc-500">
                        <span>{item.category}</span>
                        {item.subcategory && (
                          <>
                            <span aria-hidden="true">/</span>
                            <span className="text-zinc-700">{item.subcategory}</span>
                          </>
                        )}
                      </div>
                    )}
                    {item.industrialChannel &&
                      item.subcategory !== item.industrialChannel && (
                        <div className="mt-0.5 text-xs text-zinc-500">
                          Perfil: {item.industrialChannel}
                        </div>
                      )}
                  </td>

                  <td className="px-3 py-3 align-top">
                    {item.color ? (
                      <div className="flex items-start gap-2.5">
                        <span
                          className="mt-0.5 h-6 w-6 shrink-0 rounded border border-zinc-300"
                          style={{ backgroundColor: item.color.hex }}
                          title={item.color.name}
                        />
                        <div className="min-w-0 text-xs">
                          <div className="font-medium text-zinc-800 truncate max-w-[170px]">
                            {item.color.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-zinc-500 tabular-nums">
                            {item.color.hex} · {formatRgb(item.color.rgb)}
                          </div>
                          <div className="font-mono text-[11px] text-zinc-600">
                            {item.color.pantone}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-400">No aplica</span>
                    )}
                  </td>

                  <td className="px-3 py-3 align-top">
                    <span className="font-mono text-xs text-zinc-700 whitespace-nowrap">
                      {item.lot}
                    </span>
                  </td>

                  <td className="px-3 py-3 text-right align-top">
                    <div className="font-mono text-sm font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                      {item.stock}{' '}
                      <span className="font-sans text-xs font-normal text-zinc-500">
                        {item.unit}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                      Mín: {item.minStock}
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top whitespace-nowrap">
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

                  <td className="px-3 py-3 text-right align-top font-mono text-xs font-medium text-zinc-800 tabular-nums whitespace-nowrap">
                    ${item.price.toFixed(2)}
                  </td>

                  <td className="py-3 pl-3 pr-4 text-right align-top whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                        title="Registrar entrada o salida"
                      >
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                        Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditProduct(item)}
                        className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                        title="Editar producto"
                        aria-label={`Editar ${item.name}`}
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
    </div>
  );
};
