import React from 'react';
import { supabase } from '../supabase';
import { BrandLogo } from './BrandLogo';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Error inesperado en la aplicación.',
    };
  }

  handleSignOutAndReload = async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Ignore signOut errors on recovery
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Ocurrió un error al comunicarse con la base de datos Supabase.';
      if (
        this.state.message.includes('VITE_SUPABASE_URL') ||
        this.state.message.includes('VITE_SUPABASE_ANON_KEY')
      ) {
        friendlyMessage =
          'Faltan las variables de entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para conectar con Supabase.';
      } else if (
        this.state.message.toLowerCase().includes('permission denied for table')
      ) {
        friendlyMessage =
          'PostgreSQL rechazó el acceso a la tabla en Supabase ("permission denied for table"). Faltan permisos GRANT para el rol authenticated o políticas RLS en las tablas del esquema public.';
      } else if (
        this.state.message.toLowerCase().includes('row-level security') ||
        this.state.message.toLowerCase().includes('permission')
      ) {
        friendlyMessage =
          'Permisos insuficientes en Supabase (RLS) para realizar esta operación. Verifica las políticas de acceso en tu proyecto.';
      } else if (this.state.message) {
        friendlyMessage = this.state.message;
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-6">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6">
            <BrandLogo />
            <h2 className="mt-5 font-display text-lg font-semibold text-zinc-900">
              No se pudo completar la operación
            </h2>
            <p className="mt-2 text-sm text-zinc-600">{friendlyMessage}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
              >
                Reintentar
              </button>
              <button
                type="button"
                onClick={() => void this.handleSignOutAndReload()}
                className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
