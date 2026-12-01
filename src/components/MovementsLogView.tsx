import React from 'react';
import { MovementRecord } from '../types/inventory';

interface MovementsLogViewProps {
  movements: MovementRecord[];
}

export const MovementsLogView: React.FC<MovementsLogViewProps> = ({
  movements,
}) => {
  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      <div className="border-b border-zinc-200 px-5 py-4">
        <h2 className="font-display text-base font-semibold text-zinc-900">
          Historial de Movimientos y Trazabilidad de Lotes
        </h2>
        <p className="text-xs text-zinc-500">
          Registro cronológico de entradas, salidas de mostrador y consumos de laboratorio.
        </p>
      </div>

      {movements.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-zinc-500">
          No hay movimientos registrados con los filtros actuales.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-600">
                <th className="py-3 pl-5 pr-3 whitespace-nowrap">Fecha y hora</th>
                <th className="px-3 py-3 whitespace-nowrap">Ámbito</th>
                <th className="px-3 py-3 whitespace-nowrap">Ítem y SKU</th>
                <th className="px-3 py-3 whitespace-nowrap">Lote</th>
                <th className="px-3 py-3 whitespace-nowrap">Operación</th>
                <th className="px-3 py-3 text-right whitespace-nowrap">Variación</th>
                <th className="px-3 py-3 whitespace-nowrap">Perfil</th>
                <th className="py-3 pl-3 pr-5 whitespace-nowrap">Referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {movements.map((mov) => {
                const isPositive = mov.quantityDelta > 0;
                const formattedDate = new Date(mov.timestamp).toLocaleString(
                  'es-ES',
                  {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  }
                );

                return (
                  <tr key={mov.id} className="hover:bg-zinc-50/80">
                    <td className="py-3 pl-5 pr-3 font-mono text-xs text-zinc-500 tabular-nums whitespace-nowrap">
                      {formattedDate}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-700 whitespace-nowrap">
                      {mov.track === 'terminados'
                        ? 'Tienda / Terminados'
                        : 'Laboratorio'}
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-xs font-medium text-zinc-900">
                        {mov.itemName}
                      </div>
                      <div className="font-mono text-[11px] text-zinc-500">
                        {mov.sku}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-zinc-700 whitespace-nowrap">
                      {mov.lot}
                    </td>
                    <td className="px-3 py-3 text-xs font-medium text-zinc-800 whitespace-nowrap">
                      {mov.action}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                        isPositive ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {mov.quantityDelta} {mov.unit}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-700 whitespace-nowrap">
                      {mov.actorProfile}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-xs text-zinc-500 max-w-[260px] truncate">
                      {mov.reason}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
