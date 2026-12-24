import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '@/api/auth.api';
import { apiErrorMessage } from '@/api/client';
import { useAuthStore } from '@/store/authStore';
import { postAuthPath } from '@/lib/authRedirect';

// Minimal typing for Google Identity Services (https://accounts.google.com/gsi/client).
interface GoogleId {
  initialize(options: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: 'popup'; context?: 'signin' | 'signup' }): void;
  renderButton(el: HTMLElement, options: Record<string, unknown>): void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let scriptPromise: Promise<void> | undefined;

function loadScript() {
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = undefined;
      reject(new Error('Could not load Google sign-in'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/**
 * "Continue with Google". Signs in, or creates an account on first use, then
 * lands on the home page like the email login (or on `redirectTo` when given).
 * `compact` drops the "or use email" divider and shortens the note, for
 * small cards such as the home-page review prompt. Renders nothing until
 * VITE_GOOGLE_CLIENT_ID is set.
 */
export function GoogleSignInButton({
  context,
  redirectTo,
  compact = false,
}: {
  context: 'signin' | 'signup';
  redirectTo?: string;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const afterAuth = redirectTo ?? postAuthPath(location.state);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !ref.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          ux_mode: 'popup',
          context,
          callback: async ({ credential }) => {
            setError(null);
            setBusy(true);
            try {
              const res = await authApi.google(credential);
              setAccessToken(res.accessToken, res.user);
              navigate(afterAuth, { replace: true });
            } catch (err) {
              setError(apiErrorMessage(err));
            } finally {
              setBusy(false);
            }
          },
        });
        window.google.accounts.id.renderButton(ref.current, {
          type: 'standard',
          theme: 'outline',
          size: compact ? 'medium' : 'large',
          shape: 'pill',
          text: context === 'signup' ? 'signup_with' : 'continue_with',
          width: Math.min(ref.current.offsetWidth || 320, 400),
        });
      })
      .catch(() => !cancelled && setError('Google sign-in could not load. Please use email instead.'));
    return () => {
      cancelled = true;
    };
  }, [context, navigate, setAccessToken, afterAuth]);

  if (!CLIENT_ID) return null;

  if (compact) {
    return (
      <div>
        <div ref={ref} className="flex min-h-[40px] w-full justify-center" aria-busy={busy} />
        {busy && <p className="mt-1.5 text-center text-xs text-sub">Signing you in…</p>}
        {error && <p className="mt-1.5 text-center text-xs text-danger">{error}</p>}
        <p className="mt-1.5 text-center text-[11px] leading-snug text-sub">
          🔒 Your name and photo are never shown. By continuing you agree to the{' '}
          <Link to="/terms" className="text-brand">
            Terms
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <div ref={ref} className="flex min-h-[44px] w-full justify-center" aria-busy={busy} />
      {busy && <p className="mt-2 text-center text-xs text-sub">Signing you in…</p>}
      {error && <p className="mt-2 text-center text-xs text-danger">{error}</p>}
      {context === 'signup' && (
        <p className="mt-2 text-center text-[11.5px] text-sub">
          By continuing with Google you agree to the{' '}
          <Link to="/terms" className="text-brand">
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/community-guidelines" className="text-brand">
            Community Guidelines
          </Link>
          .
        </p>
      )}
      <p className="mx-auto mt-2 max-w-[340px] rounded-lg bg-brand/5 px-3 py-2 text-center text-[11.5px] leading-snug text-sub">
        🔒 We only use your Google account to sign you in. Your name and photo are never stored or shown, and your reviews stay anonymous.
      </p>
      <div className="mt-4 flex items-center gap-3 text-[11.5px] text-sub">
        <span className="h-px flex-1 bg-line" />
        or use email
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
