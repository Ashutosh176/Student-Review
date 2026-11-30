import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOME_VIDEO } from '@/lib/homeContent';

const POINTS: { icon: string; title: string; text: string }[] = [
  { icon: '✓', title: 'Verified students only', text: 'Reviewers confirm they study there with a college email or ID.' },
  { icon: '🔒', title: 'Fully anonymous', text: 'Names are never shown, not even to the college.' },
  { icon: '⚖', title: 'No deletions', text: 'Colleges can only reply in public, never edit or remove a review.' },
];

// Home-page explainer: the 20-second intro video with a custom play button
// over the poster (native controls appear once it plays). preload="none" so
// the 880 KB file is only fetched when someone chooses to watch.
export function HomeVideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    setStarted(true);
    void videoRef.current?.play();
  }

  return (
    <section className="px-4 pt-10 sm:px-7">
      <div className="relative overflow-hidden rounded-card border border-line bg-gradient-to-br from-[#F7F4EA] via-white to-[#EEF1FA] px-5 py-8 shadow-card sm:px-10 sm:py-10">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#F2B705]/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand/10 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-12">
          <div className="min-w-0">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#F2B705] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-deep">
              ▶ Watch · 20 sec
            </span>
            <h2 className="mb-2 text-2xl leading-tight sm:text-[28px]">Real reviews from students who actually study there</h2>
            <p className="mb-6 max-w-xl text-[14.5px] leading-relaxed text-sub">
              Don't decide from the brochure. See how StudentReview keeps every review honest, in 20 seconds.
            </p>

            <ul className="mb-7 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {POINTS.map((p) => (
                <li key={p.title} className="flex gap-3 rounded-xl border border-line bg-white/80 p-3.5 backdrop-blur-sm">
                  <span
                    aria-hidden
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-deep text-[15px] text-[#F2B705]"
                  >
                    {p.icon}
                  </span>
                  <span>
                    <span className="block text-[13.5px] font-semibold text-ink">{p.title}</span>
                    <span className="block text-[12.5px] leading-snug text-sub">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2.5">
              <Link to="/write-review" className="btn btn-primary">
                Review your college
              </Link>
              <Link to="/colleges" className="btn btn-ghost">
                Browse colleges
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full min-w-0 max-w-[440px]">
            <div aria-hidden className="absolute -inset-2 rounded-[22px] bg-gradient-to-br from-[#F2B705] to-brand opacity-70 blur-md" />
            <div className="relative overflow-hidden rounded-2xl bg-brand-deep shadow-2xl ring-1 ring-black/10">
              <video
                ref={videoRef}
                className="block aspect-square w-full max-w-full"
                src={HOME_VIDEO.src}
                poster={HOME_VIDEO.poster}
                controls={started}
                preload="none"
                playsInline
                aria-label={HOME_VIDEO.name}
              />
              {!started && (
                <button
                  type="button"
                  onClick={play}
                  className="group absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-black/0 to-black/0 p-5 text-left"
                  aria-label={`Play: ${HOME_VIDEO.name}`}
                >
                  {/* Kept in the bottom strip so it never covers the poster's headline. */}
                  <span className="flex items-center gap-3">
                    <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F2B705] text-2xl text-brand-deep shadow-xl transition-transform group-hover:scale-110">
                      <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#F2B705]/40" />
                      <span aria-hidden className="relative ml-1">▶</span>
                    </span>
                    <span>
                      <span className="block text-[14px] font-semibold text-white">Watch the 20-second intro</span>
                      <span className="block text-[12px] text-white/75">With sound · 0:20</span>
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
