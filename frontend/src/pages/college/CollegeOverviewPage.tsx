import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { collegeFaqs, collegeHighlights } from '@/lib/collegeFacts';
import { institutionsApi } from '@/api/institutions.api';
import { ReviewCard } from '@/components/ReviewCard';
import { useCollegeContext } from './CollegeLayout';
import { useAuthStore } from '@/store/authStore';

export function CollegeOverviewPage() {
  const inst = useCollegeContext();
  const isOrg = useAuthStore((s) => s.hasRole('ORGANIZATION'));

  const reviewsQuery = useQuery({
    queryKey: ['institution-reviews', inst.slug, 'helpful', 1],
    queryFn: () => institutionsApi.reviews(inst.slug, { sort: 'helpful', page: 1, pageSize: 1 }),
  });

  const highlights = collegeHighlights(inst);
  const faqs = collegeFaqs(inst);
  // Seed rows carry a one-line template description; once the editor's
  // overview exists it says everything that line does, and more.
  const templateDescription = !inst.description || /is a well-known institution located in/i.test(inst.description);
  const showAbout = !(templateDescription && inst.editorialOverview);
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>
      <div>
        {inst.aiSummary && (
          <div className="card mb-3 border-brand/20 bg-brand-light">
            <h4 className="mb-1.5 flex items-center gap-1.5 text-sm">✨ Students say</h4>
            <p className="text-[13.5px] leading-relaxed text-ink">{inst.aiSummary}</p>
            <p className="mt-2 text-[11px] text-sub">
              AI-summarized from recent verified reviews — not a review itself.{' '}
              <Link to={`/college/${inst.slug}/reviews`} className="text-brand">
                Read the full reviews
              </Link>
            </p>
          </div>
        )}
        {inst.summary.reviewCount === 0 && (
          <div className="card mb-3 border-brand/30 bg-brand-light">
            <h4 className="mb-1 text-sm">Be the first to review {inst.name}</h4>
            {(inst.views30d ?? 0) >= 10 ? (
              <p className="mb-3 text-[12.5px] text-sub">
                <strong className="text-ink">{inst.views30d!.toLocaleString('en-IN')} people</strong> looked at {inst.name} on StudentReview in the last 30
                days, and none of them could read what a student here thinks. If you study or studied here, a 5-minute anonymous review answers that
                for the next batch.
              </p>
            ) : (
              <p className="mb-3 text-[12.5px] text-sub">
                No student has reviewed this college yet. If you study or studied here, your anonymous review helps the next batch decide.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Link to={`/write-review?college=${inst.slug}`} className="btn btn-primary btn-sm">
                Write the first review
              </Link>
              <Link to={`/write-review?type=ADMISSION_PROCESS&college=${inst.slug}`} className="btn btn-ghost btn-sm">
                Applied here? Share your admission experience
              </Link>
            </div>
            <p className="mt-2 text-[11.5px] text-sub">
              No college email? You can verify with a photo of your student ID card or fee receipt instead; it is checked by hand and never shown
              publicly. Admission-experience reviews are open to anyone who applied, admitted or not, with no verification needed.
            </p>
          </div>
        )}
        {showAbout && (
          <div className="card mb-3">
            <h4 className="mb-2 text-sm">About</h4>
            <p className="text-[13.5px] leading-relaxed text-sub">{inst.description ?? 'No description has been added for this institution yet.'}</p>
          </div>
        )}
        <div className="card mb-3 overflow-x-auto p-0">
          <h2 className="px-4 pt-3.5 text-sm font-semibold">{inst.name} highlights</h2>
          <table className="mt-2 w-full text-[12.5px]">
            <tbody>
              {highlights.map((h) => (
                <tr key={h.label} className="border-b border-line last:border-0">
                  <th scope="row" className="w-40 px-4 py-2 text-left font-medium text-sub">
                    {h.label}
                  </th>
                  <td className="px-4 py-2">
                    {h.label === 'Official website' && inst.website ? (
                      <a href={inst.website} target="_blank" rel="noreferrer" className="text-brand">
                        {h.value}
                      </a>
                    ) : (
                      h.value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {inst.editorialOverview && (
          <div className="card mb-3">
            <h4 className="mb-2 text-sm">Editor's overview</h4>
            {inst.editorialOverview.split(/\n{2,}/).map((para, i) => (
              <p key={i} className="mb-2 text-[13.5px] leading-relaxed text-sub last:mb-0">
                {para}
              </p>
            ))}
            <p className="mt-2.5 border-t border-line pt-2 text-[11px] text-sub">
              Written by the StudentReview team from publicly available information. This is not a student review and doesn't
              affect this college's rating or ranking.{' '}
              <Link to={`/college/${inst.slug}/reviews`} className="text-brand">
                Read student reviews
              </Link>
            </p>
          </div>
        )}
        {reviewsQuery.data && reviewsQuery.data.items.length > 0 && (
          <div className="card mb-3">
            <h4 className="mb-2.5 text-sm">Popular review</h4>
            <ReviewCard review={reviewsQuery.data.items[0]} institutionName={inst.name} />
          </div>
        )}
        <div className="card">
          <h2 className="mb-2 text-sm font-semibold">Frequently asked questions about {inst.name}</h2>
          {faqs.map((f) => (
            <details key={f.q} className="border-b border-line py-2.5 last:border-0">
              <summary className="cursor-pointer text-[13.5px] font-medium">{f.q}</summary>
              <p className="mt-1.5 text-[13px] leading-relaxed text-sub">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
      <div>
        {!inst.claimed && !isOrg && (
          <div className="card mb-3 bg-brand-deep text-white">
            <h4 className="mb-1.5 text-xs text-white/60">Is this your institution?</h4>
            <p className="mb-3 text-[12.5px] text-white/75">Claim this profile to respond to reviews.</p>
            <Link to={`/claim/${inst.slug}`} className="btn w-full justify-center bg-white text-ink">
              Claim your profile
            </Link>
          </div>
        )}
        <div className="card">
          <h4 className="mb-1 text-xs text-sub">More about {inst.name}</h4>
          <ul className="text-[12.5px]">
            <li className="border-b border-line py-1.5">
              <Link to={`/college/${inst.slug}/admissions`} className="text-brand">
                How admission works
              </Link>
            </li>
            <li className="border-b border-line py-1.5">
              <Link to={`/college/${inst.slug}/courses`} className="text-brand">
                Courses offered
              </Link>
            </li>
            <li className="py-1.5">
              <Link to={`/college/${inst.slug}/questions`} className="text-brand">
                Ask current students a question
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
