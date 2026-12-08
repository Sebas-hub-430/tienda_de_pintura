import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  INDUSTRIAL_PROFILES,
  IndustrialSegment,
  InventoryTrack,
} from '../types/inventory';

export interface StockTarget {
  track: InventoryTrack;
  kind: 'finished' | 'base' | 'tint';
  id: string;
  name: string;
  sku: string;
  lot: string;
  currentStock: number;
  unit: string;
}

interface StockMovementModalProps {
  target: StockTarget | null;
  onClose: () => void;
  onConfirm: (payload: {
    target: StockTarget;
    action: 'Entrada' | 'Salida' | 'Ajuste';
    amount: number;
    actorProfile: IndustrialSegment;
    reason: string;
  }) => void;
}

export const StockMovementModal: React.FC<StockMovementModalProps> = ({
  target,
  onClose,
  onConfirm,
}) => {
  const [action, setAction] = useState<'Entrada' | 'Salida' | 'Ajuste'>('Salida');
  const [amount, setAmount] = useState<number>(1);
  const [actorProfile, setActorProfile] =
    useState<IndustrialSegment>('Coloristas de mostrador');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (Number.isNaN(amount) || amount < 0) {
      setError('Ingresa una cantidad válida.');
      return;
    }

    if (action === 'Salida' && amount > target.currentStock) {
      setError(
        `No puedes retirar más de ${target.currentStock} ${target.unit} disponibles.`
      );
      return;
    }

    onConfirm({
      target,
      action,
      amount,
      actorProfile,
      reason:
        reason.trim() ||
        `${action} manual de ${target.name} (${actorProfile})`,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <h2
              id="stock-modal-title"
              className="font-display text-base font-semibold text-zinc-900"
            >
              Movimiento de Inventario
            </h2>
            <p className="text-xs text-zinc-500 truncate max-w-[320px]">
              {target.name} · <span className="font-mono">{target.lot}</span>
            </p>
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

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs">
            <span className="text-zinc-600">Stock actual disponible:</span>
            <span className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
              {target.currentStock} {target.unit}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100 p-1">
            {(['Entrada', 'Salida', 'Ajuste'] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setAction(op)}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                  action === op
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {op}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                {action === 'Ajuste'
                  ? `Nuevo stock (${target.unit})`
                  : `Cantidad (${target.unit})`}
              </label>
              <input
                type="number"
                min={0}
                step={target.unit === 'gal' || target.unit === 'galones' ? 0.5 : 1}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
                className="h-9 w-full rounded-lg border border-zinc-200 px-2.5 font-mono text-xs text-zinc-900 tabular-nums focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Perfil operativo
              </label>
              <select
                value={actorProfile}
                onChange={(e) =>
                  setActorProfile(e.target.value as IndustrialSegment)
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

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Motivo / Referencia de despacho o ingreso
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ej. Venta mostrador, reposición proveedor, obra..."
              className="h-9 w-full rounded-lg border border-zinc-200 px-2.5 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none"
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
              Confirmar movimiento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
