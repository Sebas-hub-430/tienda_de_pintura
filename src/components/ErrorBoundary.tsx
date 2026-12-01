import React from 'react';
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

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Ocurrió un error al comunicarse con la base de datos Firestore.';
      if (this.state.message.includes('Quota exceeded')) {
        friendlyMessage =
          'Se alcanzó el límite diario de lecturas/escrituras gratuitas de Firestore. La cuota se restablecerá mañana.';
      } else if (
        this.state.message.includes('Missing or insufficient permissions')
      ) {
        friendlyMessage =
          'Permisos insuficientes en Firestore para realizar esta operación. Verifica tu sesión e intenta nuevamente.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-6">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6">
            <BrandLogo />
            <h2 className="mt-5 font-display text-lg font-semibold text-zinc-900">
              No se pudo completar la operación
            </h2>
            <p className="mt-2 text-sm text-zinc-600">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
