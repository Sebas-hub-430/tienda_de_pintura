import React, { useState } from 'react';
import { Check, Copy, LogOut, RefreshCw } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const SUPABASE_PERMISSIONS_SQL = `GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.finished_products, public.lab_bases, public.lab_tints TO authenticated;
GRANT SELECT, INSERT ON TABLE public.movements TO authenticated;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finished_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_bases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_tints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_own_all" ON public.users;
CREATE POLICY "users_own_all" ON public.users
  FOR ALL TO authenticated
  USING (auth.uid()::text = uid::text)
  WITH CHECK (auth.uid()::text = uid::text);

DROP POLICY IF EXISTS "finished_products_own_all" ON public.finished_products;
CREATE POLICY "finished_products_own_all" ON public.finished_products
  FOR ALL TO authenticated
  USING (auth.uid()::text = owner_id::text)
  WITH CHECK (auth.uid()::text = owner_id::text);

DROP POLICY IF EXISTS "lab_bases_own_all" ON public.lab_bases;
CREATE POLICY "lab_bases_own_all" ON public.lab_bases
  FOR ALL TO authenticated
  USING (auth.uid()::text = owner_id::text)
  WITH CHECK (auth.uid()::text = owner_id::text);

DROP POLICY IF EXISTS "lab_tints_own_all" ON public.lab_tints;
CREATE POLICY "lab_tints_own_all" ON public.lab_tints
  FOR ALL TO authenticated
  USING (auth.uid()::text = owner_id::text)
  WITH CHECK (auth.uid()::text = owner_id::text);

DROP POLICY IF EXISTS "movements_own_select" ON public.movements;
CREATE POLICY "movements_own_select" ON public.movements
  FOR SELECT TO authenticated
  USING (auth.uid()::text = owner_id::text);

DROP POLICY IF EXISTS "movements_own_insert" ON public.movements;
CREATE POLICY "movements_own_insert" ON public.movements
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid()::text = owner_id::text);`;

interface DbErrorNoticeProps {
  error: Error;
  retrying: boolean;
  onRetry: () => void;
  onSignOut: () => void;
}

export const DbErrorNotice: React.FC<DbErrorNoticeProps> = ({
  error,
  retrying,
  onRetry,
  onSignOut,
}) => {
  const [copied, setCopied] = useState(false);
  const lower = error.message.toLowerCase();
  const isPermissionIssue =
    lower.includes('permission denied') ||
    lower.includes('row-level security') ||
    lower.includes('42501');

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_PERMISSIONS_SQL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in some contexts
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
        <BrandLogo />

        <h1 className="mt-5 font-display text-lg font-bold text-zinc-900">
          {isPermissionIssue
            ? 'Permisos requeridos en Supabase PostgreSQL'
            : 'No se pudo conectar con Supabase'}
        </h1>

        <p className="mt-2 text-sm text-zinc-600">
          {isPermissionIssue
            ? 'La sesión inició correctamente, pero PostgreSQL rechazó el acceso a las tablas porque el rol authenticated aún no tiene permisos GRANT ni políticas RLS configuradas.'
            : error.message}
        </p>

        {isPermissionIssue && (
          <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-700">
                Ejecuta este script una sola vez en Supabase → SQL Editor:
              </span>
              <button
                type="button"
                onClick={() => void handleCopySql()}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar SQL
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-56 overflow-auto rounded-md border border-zinc-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-zinc-800">
              {SUPABASE_PERMISSIONS_SQL}
            </pre>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {retrying ? 'Verificando...' : 'Reintentar conexión'}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
};
