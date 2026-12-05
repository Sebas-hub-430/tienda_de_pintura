import React, { useEffect, useState } from 'react';
import { Database, LogIn } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../supabase';
import { BrandLogo } from './BrandLogo';

interface AuthGateProps {
  loading: boolean;
  seeding: boolean;
}

export const AuthGate: React.FC<AuthGateProps> = ({ loading, seeding }) => {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [emailMode, setEmailMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const rawError =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');

    if (rawError) {
      if (
        rawError.toLowerCase().includes('unsupported provider') ||
        rawError.toLowerCase().includes('provider is not enabled')
      ) {
        setAuthError(
          'El inicio de sesión con Google aún no está habilitado en tu proyecto de Supabase (Authentication → Providers → Google). Puedes ingresar usando correo y contraseña.'
        );
      } else {
        setAuthError(rawError);
      }
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleGoogleSignIn = async () => {
    if (!supabase) return;
    setAuthError('');
    setAuthMessage('');
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        if (
          error.message.toLowerCase().includes('unsupported provider') ||
          error.message.toLowerCase().includes('provider is not enabled')
        ) {
          setAuthError(
            'El proveedor de Google no está habilitado en Supabase (Authentication → Providers → Google). Usa correo y contraseña o actívalo en tu panel de Supabase.'
          );
        } else {
          setAuthError(`No se pudo iniciar sesión con Google: ${error.message}`);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthError(`No se pudo iniciar sesión con Google: ${msg}`);
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setAuthMessage('');
    setSigningIn(true);

    try {
      if (emailMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          if (error.message.toLowerCase().includes('invalid login credentials')) {
            setAuthError('Correo o contraseña incorrectos.');
          } else if (error.message.toLowerCase().includes('email not confirmed')) {
            setAuthError(
              'Tu correo aún no está confirmado. Revisa tu bandeja o desactiva "Confirm email" en Supabase Auth.'
            );
          } else {
            setAuthError(error.message);
          }
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          if (error.message.toLowerCase().includes('rate limit')) {
            setAuthError(
              'Límite de envío de correos alcanzado en Supabase. Desactiva "Confirm email" en Authentication → Providers → Email para crear cuentas al instante sin correo.'
            );
          } else {
            setAuthError(error.message);
          }
        } else if (!data.session) {
          const { error: loginErr } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (loginErr) {
            setAuthError(
              'Usuario creado, pero tu proyecto de Supabase aún exige confirmar el correo. Desactiva "Confirm email" en Supabase (Authentication → Providers → Email) para entrar directo sin correo.'
            );
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthError(msg);
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4 sm:p-6">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
        <BrandLogo />

        {!isSupabaseConfigured ? (
          <div className="mt-6">
            <h1 className="font-display text-xl font-bold text-zinc-900">
              Configuración de Supabase pendiente
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Agrega las variables{' '}
              <span className="font-mono text-zinc-800">VITE_SUPABASE_URL</span>{' '}
              y{' '}
              <span className="font-mono text-zinc-800">
                VITE_SUPABASE_ANON_KEY
              </span>{' '}
              en los secretos del entorno para conectar la base de datos.
            </p>
          </div>
        ) : loading || seeding ? (
          <div className="mt-6 space-y-3">
            <div className="h-5 w-48 animate-pulse rounded bg-zinc-200" />
            <div className="h-4 w-full animate-pulse rounded bg-zinc-100" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-100" />
            <p className="pt-2 text-xs text-zinc-500">
              {seeding
                ? 'Inicializando base de datos de tienda y laboratorio en Supabase...'
                : 'Conectando con la base de datos...'}
            </p>
          </div>
        ) : (
          <div className="mt-6">
            <h1 className="font-display text-xl font-bold text-zinc-900">
              Acceso al Inventario y Laboratorio
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Inicia sesión para gestionar en tiempo real el stock de productos
              terminados, galones de bases, mililitros de tintes puros y
              trazabilidad de lotes en Supabase.
            </p>

            {authError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {authError}
              </div>
            )}

            {authMessage && (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                {authMessage}
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="mt-5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operador@pintures.com"
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-900 focus:border-zinc-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-900 focus:border-zinc-500 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={signingIn}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
              >
                {signingIn
                  ? 'Procesando...'
                  : emailMode === 'login'
                    ? 'Iniciar sesión'
                    : 'Crear cuenta'}
              </button>

              <div className="flex items-center justify-center pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthMessage('');
                    setEmailMode((m) => (m === 'login' ? 'signup' : 'login'));
                  }}
                  className="text-xs text-zinc-600 hover:text-zinc-900 hover:underline"
                >
                  {emailMode === 'login'
                    ? '¿Primera vez? Crear cuenta con correo'
                    : '¿Ya tienes cuenta? Iniciar sesión'}
                </button>
              </div>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-zinc-200" />
              <span className="text-[11px] font-medium text-zinc-400">o</span>
              <div className="h-px flex-1 bg-zinc-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              Continuar con Google (requiere proveedor activo)
            </button>

            <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
              <Database
                className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                aria-hidden="true"
              />
              <span>
                Base de datos PostgreSQL en Supabase sincronizada por usuario.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
