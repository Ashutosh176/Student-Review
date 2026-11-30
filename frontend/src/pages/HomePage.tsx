import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { institutionsApi } from '@/api/institutions.api';
import { reviewsApi } from '@/api/reviews.api';
import { CollegeCard } from '@/components/CollegeCard';
import { CollegesThatListenBand } from '@/components/CollegesThatListenBand';
import { ReviewCard } from '@/components/ReviewCard';
import { HowItWorks } from '@/components/HowItWorks';
import { SearchBar } from '@/components/SearchBar';
import { CardSkeletonGrid, EmptyState } from '@/components/LoadingSkeleton';
import { useScrollOutProgress } from '@/hooks/useScrollOutProgress';
import { useHeroVisibilityStore } from '@/store/heroVisibilityStore';
import { HEADER_HEIGHT_PX } from '@/components/SiteHeader';
import { homeSeo, homeStructuredData } from '@/lib/seo/siteSeo';
import { guidesApi } from '@/api/guides.api';
import { HOME_COLLEGE_TYPES, HOME_FAQS, HOME_POPULAR_COLLEGES, HOME_VIDEO, homeVideoStructuredData } from '@/lib/homeContent';

export function HomePage() {
  const statsQuery = useQuery({ queryKey: ['institutions', 'stats'], queryFn: institutionsApi.stats, staleTime: 5 * 60 * 1000 });

  const trendingQuery = useQuery({
    queryKey: ['institutions', 'trending'],
    queryFn: () => institutionsApi.list({ sort: 'trending', pageSize: 4 }),
  });
  const topRatedQuery = useQuery({
    queryKey: ['institutions', 'top-rated'],
    queryFn: () => institutionsApi.list({ sort: 'rating', pageSize: 4 }),
  });
  const latestReviewsQuery = useQuery({ queryKey: ['reviews', 'latest'], queryFn: () => reviewsApi.latest(3) });
  const guidesQuery = useQuery({ queryKey: ['guides'], queryFn: guidesApi.list, staleTime: 10 * 60 * 1000 });

  // The header's nav/search transition tracks this continuously (0 = hero
  // fully visible, 1 = hero fully scrolled out from under the sticky
  // header) rather than a boolean — see SiteHeader. The `-HEADER_HEIGHT_PXpx`
  // top margin shrinks the observed region so progress tracks what's
  // actually visible beneath the sticky header, not the raw viewport.
  const { ref: heroRef, progress: heroProgress } = useScrollOutProgress<HTMLElement>(`-${HEADER_HEIGHT_PX}px 0px 0px 0px`);
  const setHeroProgress = useHeroVisibilityStore((s) => s.setHeroProgress);
  const clearHero = useHeroVisibilityStore((s) => s.clearHero);

  useEffect(() => {
    setHeroProgress(heroProgress);
  }, [heroProgress, setHeroProgress]);

  useEffect(() => clearHero, [clearHero]);

  const origin = 'https://studentreview.in';
  const structuredData = [
    ...homeStructuredData(origin),
    homeVideoStructuredData(origin),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  return (
    <>
      <Helmet>
        <title>{homeSeo.title}</title>
        <meta name="description" content={homeSeo.description} />
        <link rel="canonical" href={`${origin}/`} />
        <meta property="og:title" content={homeSeo.title} />
        <meta property="og:description" content={homeSeo.description} />
        <meta property="og:url" content={`${origin}/`} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <section ref={heroRef} className="relative isolate bg-brand px-4 py-14 text-center text-white sm:px-6 sm:py-16">
        {/* Background photo: softly blurred (scaled up so the blur never shows a hard edge) under a brand tint that keeps the white text legible. */}
        {/* Clipping lives on this wrapper (not the section) so the search suggestions can overflow the hero. */}
        <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden">
          <img
            src="/hero.jpg"
            alt=""
            fetchPriority="high"
            className="h-full w-full scale-110 object-cover object-[center_35%] blur-[3px]"
          />
        </div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-dark/55 via-brand/35 to-brand-deep/60" />
        <h1 className="mx-auto mb-3 max-w-2xl text-3xl leading-tight [text-shadow:0_2px_14px_rgba(10,16,40,0.55)] sm:text-[38px]">Know what students really think.</h1>
        <p className="mx-auto mb-6 max-w-lg text-[15px] text-white/95 [text-shadow:0_1px_10px_rgba(10,16,40,0.6)]">
          Explore honest student experiences, ratings and reviews of colleges and universities across India.
        </p>
        <SearchBar variant="hero" />
      </section>

      <section className="px-4 py-9 sm:px-7">
        <h3 className="mb-4 text-lg">Trending this week</h3>
        {trendingQuery.isLoading && <CardSkeletonGrid />}
        {trendingQuery.data && trendingQuery.data.items.length === 0 && (
          <div className="mb-9">
            <EmptyState
              title="Nothing trending this week yet"
              description="Colleges trend here when students review them. Studied somewhere? Yours could be first."
              action={
                <Link to="/write-review" className="btn btn-primary btn-sm">
                  Write a review
                </Link>
              }
            />
          </div>
        )}
        {trendingQuery.data && trendingQuery.data.items.length > 0 && (
          <div className="mb-9 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {trendingQuery.data.items.map((inst) => (
              <CollegeCard key={inst.id} institution={inst} trending />
            ))}
          </div>
        )}

        <h3 className="mb-4 text-lg">Top rated colleges</h3>
        {topRatedQuery.isLoading && <CardSkeletonGrid />}
        {topRatedQuery.data && topRatedQuery.data.items.length === 0 && (
          <EmptyState title="No colleges available yet" description="Check back once colleges and reviews are added." />
        )}
        {topRatedQuery.data && topRatedQuery.data.items.length > 0 && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {topRatedQuery.data.items.map((inst) => (
              <CollegeCard key={inst.id} institution={inst} />
            ))}
          </div>
        )}

        {latestReviewsQuery.data && latestReviewsQuery.data.length > 0 && (
          <>
            <h3 className="mb-4 mt-9 text-lg">Latest student reviews</h3>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {latestReviewsQuery.data.map((r) => (
                <ReviewCard key={r.id} review={r} institutionName={r.institution.name} />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="border-t border-line px-4 py-10 sm:px-7">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,420px)_1fr]">
          {/* preload="none": the poster shows until someone presses play, so
              the video costs nothing for visitors who don't watch it. */}
          <video
            className="w-full rounded-xl border border-line shadow-sm"
            src={HOME_VIDEO.src}
            poster={HOME_VIDEO.poster}
            controls
            preload="none"
            playsInline
            aria-label={HOME_VIDEO.name}
          />
          <div>
            <h2 className="mb-2 text-lg">See how StudentReview works in 20 seconds</h2>
            <ul className="mb-5 space-y-2 text-[14px] text-sub">
              <li>✓ Reviews come from students who verify with their college email or ID.</li>
              <li>✓ Your name is never shown, not even to the college.</li>
              <li>✓ No college can edit or remove a review. Colleges can only reply, in public.</li>
            </ul>
            <div className="flex flex-wrap gap-2">
              <Link to="/write-review" className="btn btn-primary btn-sm">
                Review your college
              </Link>
              <Link to="/colleges" className="btn btn-ghost btn-sm">
                Browse colleges
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line px-4 py-10 sm:px-7">
        <h2 className="mb-1 text-lg">Explore college reviews by type</h2>
        <p className="mb-4 text-[13.5px] text-sub">Verified student reviews, admission steps and FAQs for every college on StudentReview.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {HOME_COLLEGE_TYPES.map((t) => (
            <Link
              key={t.type}
              to={`/colleges?type=${t.type}`}
              className="card block transition-colors hover:border-brand"
            >
              <div className="text-[14px] font-semibold">{t.label}</div>
              <div className="mt-0.5 text-[12px] text-sub">{t.blurb}</div>
            </Link>
          ))}
        </div>

        <h2 className="mb-3 mt-9 text-lg">Popular colleges</h2>
        <div className="flex flex-wrap gap-2">
          {HOME_POPULAR_COLLEGES.map((c) => (
            <Link
              key={c.slug}
              to={`/college/${c.slug}`}
              className="rounded-full border border-line px-3 py-1.5 text-[13px] transition-colors hover:border-brand hover:text-brand"
            >
              {c.name} reviews
            </Link>
          ))}
          <Link to="/colleges" className="rounded-full px-3 py-1.5 text-[13px] font-medium text-brand hover:underline">
            All colleges →
          </Link>
        </div>

        {guidesQuery.data && guidesQuery.data.length > 0 && (
          <>
            <h2 className="mb-3 mt-9 text-lg">Guides for choosing a college</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {guidesQuery.data.slice(0, 6).map((g) => (
                <Link key={g.slug} to={`/guides/${g.slug}`} className="card block transition-colors hover:border-brand">
                  <div className="text-[14px] font-semibold leading-snug">{g.title}</div>
                  <div className="mt-1 line-clamp-2 text-[12.5px] text-sub">{g.description}</div>
                </Link>
              ))}
            </div>
            <Link to="/guides" className="mt-3 inline-block text-[13px] font-medium text-brand hover:underline">
              All guides →
            </Link>
          </>
        )}
      </section>

      <HowItWorks institutionCount={statsQuery.data?.institutionCount} />

      <CollegesThatListenBand />

      <section className="px-4 py-12 text-center sm:px-7">
        <h3 className="mb-2 text-lg">For Colleges</h3>
        <p className="mx-auto mb-5 max-w-md text-sm text-sub">
          Claim your official profile to respond to reviews and access reputation analytics. Claimed colleges are featured among{' '}
          <Link to="/colleges-that-listen" className="text-brand hover:underline">
            colleges that listen to their students
          </Link>
          .
        </p>
        <Link to="/colleges" className="btn btn-primary">
          Claim Your Profile
        </Link>
      </section>

      <section className="border-t border-line px-4 py-10 sm:px-7">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-3 text-lg">Frequently asked questions</h2>
          {HOME_FAQS.map((f) => (
            <details key={f.q} className="border-b border-line py-3 last:border-0">
              <summary className="cursor-pointer text-[14px] font-medium">{f.q}</summary>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-sub">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
