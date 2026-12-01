import { useMemo, useState } from 'react';
import type { InstitutionDetail } from '@/types';
import { QUOTA_LABELS, defaultQuota, filterCutoffs, isPaper2Programme, josaaCutoffs } from '@/lib/collegeFacts';

const CATEGORY_ORDER = ['OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST', 'OPEN (PwD)', 'EWS (PwD)', 'OBC-NCL (PwD)', 'SC (PwD)', 'ST (PwD)'];
const GENDER_LABELS: Record<string, string> = {
  'Gender-Neutral': 'Gender-neutral',
  'Female-only (including Supernumerary)': 'Female-only',
};

function ordered(values: string[], order: string[]) {
  return [...values].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
}

// Official JoSAA opening/closing ranks for one college, filterable by
// category, gender pool and quota (defaults: OPEN, gender-neutral, the
// college's main quota).
export function CutoffExplorer({ inst }: { inst: InstitutionDetail }) {
  const data = useMemo(() => josaaCutoffs(inst), [inst]);
  const [category, setCategory] = useState('OPEN');
  const [gender, setGender] = useState('Gender-Neutral');
  const [quota, setQuota] = useState(() => (data ? defaultQuota(data.rows) : 'AI'));
  const [query, setQuery] = useState('');

  if (!data) return null;

  const categories = ordered([...new Set(data.rows.map((r) => r.category))], CATEGORY_ORDER);
  const genders = ordered([...new Set(data.rows.map((r) => r.gender ?? ''))].filter(Boolean), Object.keys(GENDER_LABELS));
  const quotas = ordered([...new Set(data.rows.map((r) => r.quota ?? ''))].filter(Boolean), Object.keys(QUOTA_LABELS));
  const needle = query.trim().toLowerCase();
  const rows = filterCutoffs(data.rows, category, gender, quota).filter((r) => !needle || r.course.name.toLowerCase().includes(needle));

  const select = 'rounded-md border border-line bg-white px-2.5 py-1.5 text-[12.5px] outline-none focus:border-brand';

  return (
    <div className="card overflow-hidden p-0">
      <div className="border-b border-line px-4 py-3.5">
        <h2 className="text-sm font-semibold">
          {inst.name} cutoff {data.year}: JoSAA opening and closing ranks
        </h2>
        <p className="mt-1 text-[12px] text-sub">
          {data.exam} ranks from the final round{data.round ? ` (round ${data.round})` : ''} of JoSAA {data.year}. OPEN seats use the common rank
          list; category seats use category ranks. A closing rank is the last rank that got a seat, and it changes every year.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <select aria-label="Category" className={select} value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select aria-label="Gender" className={select} value={gender} onChange={(e) => setGender(e.target.value)}>
            {genders.map((g) => (
              <option key={g} value={g}>
                {GENDER_LABELS[g] ?? g}
              </option>
            ))}
          </select>
          {quotas.length > 1 && (
            <select aria-label="Quota" className={select} value={quota} onChange={(e) => setQuota(e.target.value)}>
              {quotas.map((q) => (
                <option key={q} value={q}>
                  {QUOTA_LABELS[q] ?? q} quota
                </option>
              ))}
            </select>
          )}
          <input
            aria-label="Filter programmes"
            placeholder="Filter programmes, e.g. Computer"
            className={`${select} min-w-[200px] flex-1`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      {rows.length > 0 ? (
        <div className="max-h-[520px] overflow-auto">
          <table className="w-full text-[12.5px]">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-line text-left text-[11.5px] text-sub">
                <th className="px-4 py-2">Programme</th>
                <th className="px-4 py-2 text-right">Opening rank</th>
                <th className="px-4 py-2 text-right">Closing rank</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-2">
                    {r.course.name}
                    {isPaper2Programme(r.course.name) && <span className="ml-1.5 text-[11px] text-sub">(JEE Main Paper 2 rank)</span>}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">{r.openingRank?.toLocaleString('en-IN') ?? '—'}</td>
                  <td className="px-4 py-2 text-right font-semibold tabular-nums">{r.closingRank?.toLocaleString('en-IN') ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-4 py-5 text-[12.5px] text-sub">No seats in this combination. Try another category, gender pool or quota.</p>
      )}
      <p className="border-t border-line px-4 py-2.5 text-[11px] text-sub">
        Source: Joint Seat Allocation Authority (JoSAA),{' '}
        <a href="https://josaa.admissions.nic.in" target="_blank" rel="noreferrer" className="text-brand">
          josaa.admissions.nic.in
        </a>
        . Ranks for PwD seats are within the PwD rank list. Always check the official site before choice filling.
      </p>
    </div>
  );
}
