import { useMutation, useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { adminApi, type SignupBucket, type SignupStats } from '@/api/admin.api';
import { apiErrorMessage } from '@/api/client';
import { DashboardTopbar } from '@/layouts/DashboardLayout';
import { KpiCard } from '@/components/KpiCard';

export function AdminAnalyticsPage() {
  const query = useQuery({ queryKey: ['admin', 'analytics'], queryFn: adminApi.analytics });
  const recomputeMutation = useMutation({ mutationFn: adminApi.recomputeRankings });

  return (
    <div>
      <Helmet>
        <title>Platform Analytics — Admin — StudentReview</title>
      </Helmet>
      <DashboardTopbar
        crumb="Admin"
        title="Platform Analytics"
        right={
          <div className="flex flex-col items-end gap-1">
            <button className="btn btn-ghost btn-sm" onClick={() => recomputeMutation.mutate()} disabled={recomputeMutation.isPending}>
              {recomputeMutation.isPending ? 'Recomputing…' : recomputeMutation.isSuccess ? 'Rankings updated ✓' : 'Recompute rankings'}
            </button>
            {recomputeMutation.isError && (
              <p className="text-[11.5px] text-danger">{apiErrorMessage(recomputeMutation.error)}</p>
            )}
          </div>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Daily Active Users" value={query.data?.dailyActiveUsers ?? '—'} />
        <KpiCard label="New Users (7d)" value={query.data?.newUsers7d ?? '—'} />
        <KpiCard label="Reviews Approved (7d)" value={query.data?.reviewsApproved7d ?? '—'} />
        <KpiCard label="Reviews Rejected (7d)" value={query.data?.reviewsRejected7d ?? '—'} />
      </div>
      {query.data?.signups && <SignupBreakdown stats={query.data.signups} />}
    </div>
  );
}

const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : '—');

function SignupRow({ label, b }: { label: string; b: SignupBucket }) {
  return (
    <>
      <tr className="border-t border-line">
        <td className="py-2 pr-3 font-semibold" rowSpan={2}>{label}</td>
        <td className="py-2 pr-3">Google</td>
        <td className="py-2 pr-3 text-right tabular-nums">{b.google}</td>
        <td className="py-2 pr-3 text-right tabular-nums">{b.googleWithReview}</td>
        <td className="py-2 text-right tabular-nums">{pct(b.googleWithReview, b.google)}</td>
      </tr>
      <tr>
        <td className="py-2 pr-3">Email</td>
        <td className="py-2 pr-3 text-right tabular-nums">{b.email}</td>
        <td className="py-2 pr-3 text-right tabular-nums">{b.emailWithReview}</td>
        <td className="py-2 text-right tabular-nums">{pct(b.emailWithReview, b.email)}</td>
      </tr>
    </>
  );
}

// Google sign-in went live on 23 Dec 2026: compare how each sign-up method
// converts into reviews.
function SignupBreakdown({ stats }: { stats: SignupStats }) {
  const days = [...stats.daily].reverse();
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <section className="rounded-card border border-line bg-white p-4">
        <h2 className="text-[15px] font-semibold text-ink">Sign-ups: Google vs email</h2>
        <p className="mb-3 text-[12px] text-sub">New accounts, and how many of them have written at least one review.</p>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11.5px] uppercase tracking-wide text-sub">
              <th className="pb-1 pr-3 font-medium">Period</th>
              <th className="pb-1 pr-3 font-medium">Method</th>
              <th className="pb-1 pr-3 text-right font-medium">Sign-ups</th>
              <th className="pb-1 pr-3 text-right font-medium">Wrote a review</th>
              <th className="pb-1 text-right font-medium">Rate</th>
            </tr>
          </thead>
          <tbody>
            <SignupRow label="Last 7 days" b={stats.last7d} />
            <SignupRow label="Last 30 days" b={stats.last30d} />
          </tbody>
        </table>
      </section>
      <section className="rounded-card border border-line bg-white p-4">
        <h2 className="text-[15px] font-semibold text-ink">Sign-ups by day</h2>
        <p className="mb-3 text-[12px] text-sub">Last 14 days, India time, newest first.</p>
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11.5px] uppercase tracking-wide text-sub">
              <th className="pb-1 pr-3 font-medium">Date</th>
              <th className="pb-1 pr-3 text-right font-medium">Google</th>
              <th className="pb-1 pr-3 text-right font-medium">Email</th>
              <th className="pb-1 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date} className="border-t border-line">
                <td className="py-1.5 pr-3">{new Date(`${d.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                <td className="py-1.5 pr-3 text-right tabular-nums">{d.google}</td>
                <td className="py-1.5 pr-3 text-right tabular-nums">{d.email}</td>
                <td className="py-1.5 text-right font-semibold tabular-nums">{d.google + d.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
