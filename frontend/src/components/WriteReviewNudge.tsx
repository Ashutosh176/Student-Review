import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { useAuthStore } from '@/store/authStore';

// A small card that slides in on the home page, asking visitors who studied
// at a college to review it. Shows after 12 seconds or half a page of
// scrolling (people who have looked around), once per 7 days if dismissed.
// Signed-out visitors also get a one-tap Google sign-up that lands them
// straight on the review form, since sign-up is where most visitors drop off.
const KEY = 'sr:reviewNudge:dismissedAt';
const REVIEW_PATH = '/write-review?utm_source=home_nudge';
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

function snoozed(): boolean {
  try {
    const at = Number(localStorage.getItem(KEY) ?? 0);
    return Date.now() - at < SNOOZE_MS;
  } catch {
    return false;
  }
}

export function WriteReviewNudge() {
  const [open, setOpen] = useState(false);
  const signedIn = useAuthStore((s) => Boolean(s.user));

  useEffect(() => {
    if (snoozed()) return;
    const show = () => setOpen(true);
    const timer = window.setTimeout(show, 12000);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.5) show();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {
      /* private mode: just close */
    }
  };

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-label="Write a review"
      className="fixed inset-x-3 bottom-3 z-40 rounded-xl border border-line bg-white p-4 shadow-xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[340px]"
    >
      <button type="button" onClick={dismiss} aria-label="Close" className="absolute right-2.5 top-2 text-lg leading-none text-sub hover:text-ink">
        ×
      </button>
      <p className="pr-5 text-[15px] font-semibold">Studied at a college in India? 🎓</p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-sub">
        Tell the next batch what the brochure doesn't: placements, faculty, hostel, fees. It takes about 3 minutes and your name is never
        shown.
      </p>
      <div className="mt-3 flex items-center gap-2">
        <Link to={REVIEW_PATH} onClick={dismiss} className="btn btn-primary btn-sm">
          Write your review
        </Link>
        <button type="button" onClick={dismiss} className="btn btn-ghost btn-sm">
          Not now
        </button>
      </div>
      {!signedIn && (
        <div className="mt-3 border-t border-line pt-3">
          <p className="mb-2 text-center text-[11.5px] text-sub">New here? Sign up in one tap and go straight to the form:</p>
          <GoogleSignInButton context="signup" redirectTo={REVIEW_PATH} compact />
        </div>
      )}
      <p className="mt-2 text-[11.5px] text-sub">Current students, alumni and former students can review. Applicants can share their admission experience.</p>
    </div>
  );
}
