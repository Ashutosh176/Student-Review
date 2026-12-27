import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { RatingBar } from '@/components/RatingBar';
import { formatLakh, placementSections, placementSummary, programmeLabel } from '@/lib/collegeFacts';
import { collegeSeoMeta } from '@/lib/seo/collegeSeo';
import { useCollegeContext } from './CollegeLayout';

export function CollegePlacementsPage() {
  const inst = useCollegeContext();
  const placement = inst.summary.ratings.find((r) => r.category === 'PLACEMENT');
  const seo = collegeSeoMeta(inst, 'placements');
  const sections = placementSections(inst);
  const summary = placementSummary(inst);
  const stats = inst.placementStats;

  return (
    <div className="flex flex-col gap-3">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={`${window.location.origin}${seo.path}`} />
      </Helmet>

      {stats && summary && (
        <div className="card overflow-hidden p-0">
          <div className="border-b border-line px-4 py-3.5">
            <h2 className="text-sm font-semibold">
              {inst.name} placements: NIRF {stats.year} data
            </h2>
            <p className="mt-1 text-[12px] text-sub">
              Figures for the last three graduating batches, as reported by the institution to the National Institutional Ranking Framework.
              "Placed" does not count students who went on to higher studies.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-md bg-surface px-3 py-2">
                <div className="text-[11px] text-sub">Median salary, {summary.year} batch</div>
                <div className="text-base font-semibold">{formatLakh(summary.medianSalary)}</div>
              </div>
              <div className="rounded-md bg-surface px-3 py-2">
                <div className="text-[11px] text-sub">Graduates placed</div>
                <div className="text-base font-semibold">
                  {summary.placed.toLocaleString('en-IN')} of {summary.graduating.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-md bg-surface px-3 py-2">
                <div className="text-[11px] text-sub">Went for higher studies</div>
                <div className="text-base font-semibold">{summary.higherStudies.toLocaleString('en-IN')}</div>
              </div>
            </div>
            <p className="mt-2 text-[11.5px] text-sub">Headline figures are for {programmeLabel(summary.programme)}.</p>
          </div>
          {sections.map((s) => (
            <div key={s.programme} className="border-b border-line last:border-0">
              <h3 className="px-4 pt-3 text-[12.5px] font-semibold capitalize">{programmeLabel(s.programme)}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="border-b border-line text-left text-[11.5px] text-sub">
                      <th className="px-4 py-2">Graduating batch</th>
                      <th className="px-4 py-2 text-right">Graduated</th>
                      <th className="px-4 py-2 text-right">Placed</th>
                      <th className="px-4 py-2 text-right">Median salary</th>
                      <th className="px-4 py-2 text-right">Higher studies</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.rows.map((r) => (
                      <tr key={r.year} className="border-b border-line last:border-0">
                        <td className="px-4 py-2">{r.year}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{r.graduating.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{r.placed.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-2 text-right font-semibold tabular-nums">{r.medianSalary ? formatLakh(r.medianSalary) : '—'}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{r.higherStudies.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <p className="border-t border-line px-4 py-2.5 text-[11px] text-sub">
            Source: NIRF India Rankings {stats.year}, data submitted by the institution ({stats.nirfId}).{' '}
            <a href={stats.sourceUrl} target="_blank" rel="noreferrer" className="text-brand">
              View the original PDF
            </a>
            . Median salary is per year, for graduates who were placed.
          </p>
        </div>
      )}

      {inst.summary.reviewCount > 0 ? (
        <div className="card">
          <h4 className="mb-2.5 text-sm">What students say about placements</h4>
          <RatingBar category="PLACEMENT" value={placement?.average ?? 0} />
          <p className="mt-2.5 text-[13px] text-sub">Based on {placement?.count ?? 0} verified reviews mentioning placements.</p>
        </div>
      ) : (
        <div className="card border-brand/30 bg-brand-light">
          <h4 className="mb-1 text-sm">How were placements for you?</h4>
          <p className="mb-3 text-[12.5px] text-sub">
            Official numbers don't tell you which companies came, how the placement cell helped, or what the median hides. If you study or
            studied at {inst.name}, an anonymous review fills that gap for the next batch.
          </p>
          <Link to={`/write-review?college=${inst.slug}`} className="btn btn-primary btn-sm">
            Review placements at {inst.name}
          </Link>
        </div>
      )}

      {stats && (
        <div className="card">
          <h4 className="mb-1.5 text-sm">Making sense of these numbers</h4>
          <ul className="space-y-1 text-[13px]">
            <li>
              <Link to="/guides/how-to-check-college-placement-claims" className="text-brand hover:underline">
                How to read a college&apos;s real placement record
              </Link>
            </li>
            <li>
              <Link to="/guides/highest-median-salary-colleges-india" className="text-brand hover:underline">
                Colleges ranked by NIRF median salary
              </Link>
            </li>
          </ul>
        </div>
      )}

      {!stats && inst.summary.reviewCount > 0 && (
        <div className="card py-8 text-center text-[13px] text-sub">
          Official placement figures for {inst.name} aren't available yet. They appear here when the college reports them to NIRF.
        </div>
      )}
    </div>
  );
}
