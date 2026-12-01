import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Database, LogIn } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { BrandLogo } from './BrandLogo';

interface AuthGateProps {
  loading: boolean;
  seeding: boolean;
}

export const AuthGate: React.FC<AuthGateProps> = ({ loading, seeding }) => {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Se cerró la ventana de inicio de sesión antes de completar.');
      } else {
        setAuthError('No se pudo iniciar sesión con Google. Intenta nuevamente.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4 sm:p-6">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
        <BrandLogo />

        {loading || seeding ? (
          <div className="mt-6 space-y-3">
            <div className="h-5 w-48 animate-pulse rounded bg-zinc-200" />
            <div className="h-4 w-full animate-pulse rounded bg-zinc-100" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-100" />
            <p className="pt-2 text-xs text-zinc-500">
              {seeding
                ? 'Inicializando base de datos de tienda y laboratorio en Firestore...'
                : 'Conectando con la base de datos...'}
            </p>
          </div>
        ) : (
          <div className="mt-6">
            <h1 className="font-display text-xl font-bold text-zinc-900">
              Acceso al Inventario y Laboratorio
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Inicia sesión con tu cuenta de Google para gestionar en tiempo real
              el stock de productos terminados, galones de bases, mililitros de
              tintes puros y trazabilidad de lotes en Cloud Firestore.
            </p>

            {authError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {signingIn ? 'Conectando...' : 'Continuar con Google'}
            </button>

            <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
              <Database className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
              <span>
                Base de datos Firestore sincronizada con reglas de acceso por propietario.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
