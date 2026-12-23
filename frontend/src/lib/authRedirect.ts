// Where to go after logging in or signing up. The default is the home page.
// The one exception: someone sent to log in from the review form (via
// ProtectedRoute's `state.from`) goes straight back to that form, with its
// ?college=… preselection intact, instead of having to find the college again.

export interface AuthRedirectState {
  from?: { pathname?: string; search?: string };
}

const RETURN_PATHS = ['/write-review'];

export function reviewReturnPath(state: unknown): string | null {
  const from = (state as AuthRedirectState | null)?.from;
  if (!from?.pathname || !RETURN_PATHS.includes(from.pathname)) return null;
  const search = typeof from.search === 'string' && from.search.startsWith('?') ? from.search : '';
  return `${from.pathname}${search}`;
}

export function postAuthPath(state: unknown): string {
  return reviewReturnPath(state) ?? '/';
}
