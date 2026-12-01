import { Helmet } from 'react-helmet-async';
import { Badge } from '@/components/Badge';
import { collegeSeoMeta } from '@/lib/seo/collegeSeo';
import { admissionGuide } from '@/lib/collegeFacts';
import { CutoffExplorer } from '@/components/CutoffExplorer';
import { useCollegeContext } from './CollegeLayout';

function formatInr(amount?: number | null): string | null {
  if (!amount) return null;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function CollegeAdmissionsPage() {
  const inst = useCollegeContext();
  const coursesWithFees = inst.courses.filter((c) => c.feePerYearInr || c.totalFeeInr);
  const guide = admissionGuide(inst);
  // JoSAA rows (with a quota) get the filterable explorer; anything else
  // keeps the simple table below.
  const otherCutoffs = inst.admissionCutoffs.filter((c) => !c.quota);
  // Seed placeholder text adds nothing beyond the guide above it.
  const admissionProcess = inst.admissionProcess && !/as per the admission policy/i.test(inst.admissionProcess) ? inst.admissionProcess : null;

  const seoMeta = collegeSeoMeta(inst, 'admissions');
  const seoTags = (
    <Helmet>
      <title>{seoMeta.title}</title>
      <meta name="description" content={seoMeta.description} />
      <link rel="canonical" href={`${window.location.origin}${seoMeta.path}`} />
    </Helmet>
  );

  return (
    <div className="flex flex-col gap-4">
      {seoTags}
      <CutoffExplorer inst={inst} />
      <div className="card">
        <h2 className="mb-1.5 text-sm font-semibold">How admission works at {inst.name}</h2>
        <p className="mb-2.5 text-[13.5px] leading-relaxed text-sub">{guide.intro}</p>
        <ol className="list-decimal space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-sub">
          {guide.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        {guide.note && <p className="mt-2.5 text-[12.5px] text-sub">{guide.note}</p>}
        <p className="mt-2.5 border-t border-line pt-2 text-[11px] text-sub">
          Dates, eligibility and seat details change every year. Always confirm on the official website and the counselling portal.
        </p>
      </div>
      {admissionProcess && (
        <div className="card">
          <h4 className="mb-2.5 text-sm">Admission process</h4>
          <p className="text-[13.5px] leading-relaxed text-sub">{admissionProcess}</p>
        </div>
      )}

      {inst.entranceExams.length > 0 && (
        <div className="card">
          <h4 className="mb-2.5 text-sm">Entrance exams accepted</h4>
          <div className="flex flex-wrap gap-2">
            {inst.entranceExams.map((exam) => (
              <Badge key={exam} kind="org">
                {exam}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {coursesWithFees.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <h4 className="px-4 pt-3.5 text-sm">Course fees</h4>
          <table className="mt-2.5 w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-line text-left text-[11.5px] text-sub">
                <th className="px-4 py-2">Course</th>
                <th className="px-4 py-2">Fee / year</th>
                <th className="px-4 py-2">Total fee</th>
              </tr>
            </thead>
            <tbody>
              {coursesWithFees.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-2">
                    {c.name} <span className="text-sub">({c.level})</span>
                  </td>
                  <td className="px-4 py-2">{formatInr(c.feePerYearInr) ?? '—'}</td>
                  <td className="px-4 py-2">{formatInr(c.totalFeeInr) ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {otherCutoffs.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <h4 className="px-4 pt-3.5 text-sm">Admission cutoffs</h4>
          <p className="px-4 pb-1 text-[11.5px] text-sub">Rank or percentile needed to secure admission in a past year.</p>
          <table className="mt-1.5 w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-line text-left text-[11.5px] text-sub">
                <th className="px-4 py-2">Course</th>
                <th className="px-4 py-2">Exam</th>
                <th className="px-4 py-2">Category</th>
                <th className="px-4 py-2">Year</th>
                <th className="px-4 py-2">Closing rank</th>
                <th className="px-4 py-2">Percentile</th>
              </tr>
            </thead>
            <tbody>
              {otherCutoffs.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-2">{c.course.name}</td>
                  <td className="px-4 py-2">{c.examName}</td>
                  <td className="px-4 py-2">{c.category}</td>
                  <td className="px-4 py-2">{c.year}</td>
                  <td className="px-4 py-2">{c.closingRank?.toLocaleString('en-IN') ?? '—'}</td>
                  <td className="px-4 py-2">{c.percentile ? `${c.percentile}%` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
