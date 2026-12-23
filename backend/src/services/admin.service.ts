import { summarizeSignups } from './signupStats.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { toSlug } from '../utils/slug.js';
import { notify, notifySavedCollegeReviewers, notifyWithEmail } from './notification.service.js';
import { CLARIFICATION_PREFIX, clarificationRequestOf } from '../utils/clarification.js';
import { getOrCreateRole } from './role.util.js';
import { deleteLogoImage, storeLogoImage } from '../middlewares/upload.js';
import { parseOutreachEmails } from './outreach.service.js';
import { publicReviewWhere } from '../utils/publishing.js';
import { getPlatformSettings, updatePlatformSettings, type PlatformSettingsInput } from './settings.service.js';
import type { AdminActionType, InstitutionType, ReviewStatus, RoleName } from '@prisma/client';

export async function dashboardStats() {
  const [totalUsers, totalReviews, pendingModeration, pendingInstitutions, reportsLast24h, topInstitutions] = await Promise.all([
    prisma.user.count(),
    prisma.review.count(),
    prisma.review.count({ where: { status: { in: ['PENDING', 'FLAGGED', 'REJECTED'] } } }),
    prisma.institution.count({ where: { status: 'PENDING' } }),
    prisma.reviewReport.count({ where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
    prisma.review.groupBy({ by: ['institutionId'], where: { status: 'APPROVED' }, _count: { _all: true }, orderBy: { _count: { institutionId: 'desc' } }, take: 5 }),
  ]);

  const institutions = await prisma.institution.findMany({
    where: { id: { in: topInstitutions.map((t) => t.institutionId) } },
    select: { id: true, name: true },
  });
  const nameOf = new Map(institutions.map((i) => [i.id, i.name]));

  return {
    totalUsers,
    totalReviews,
    pendingModeration,
    pendingInstitutions,
    reportsLast24h,
    topInstitutions: topInstitutions.map((t) => ({ name: nameOf.get(t.institutionId), reviews: t._count._all })),
  };
}

export async function platformAnalytics() {
  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [dau, newUsers7d, approved7d, rejected7d] = await Promise.all([
    prisma.user.count({ where: { lastLoginAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
    prisma.user.count({ where: { createdAt: { gte: since7d } } }),
    prisma.review.count({ where: { status: 'APPROVED', createdAt: { gte: since7d } } }),
    prisma.review.count({ where: { status: 'REJECTED', createdAt: { gte: since7d } } }),
  ]);
  const recent = await prisma.user.findMany({
    where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
    select: { createdAt: true, googleId: true, _count: { select: { reviews: true } } },
  });
  const signups = summarizeSignups(
    recent.map((u) => ({ createdAt: u.createdAt, googleId: u.googleId, reviewCount: u._count.reviews })),
    new Date(),
  );
  return { dailyActiveUsers: dau, newUsers7d, reviewsApproved7d: approved7d, reviewsRejected7d: rejected7d, signups };
}

export async function listUsers(params: { q?: string; page: number; pageSize: number }) {
  const where = params.q
    ? { OR: [{ username: { contains: params.q, mode: 'insensitive' as const } }, { email: { contains: params.q, mode: 'insensitive' as const } }] }
    : {};
  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (params.page - 1) * params.pageSize,
      take: params.pageSize,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        email: true,
        status: true,
        roles: { select: { role: { select: { name: true } } } },
        _count: { select: { reviews: true } },
      },
    }),
  ]);
  return { total, page: params.page, pageSize: params.pageSize, items };
}

export async function setUserStatus(adminUserId: string, targetUserId: string, status: 'ACTIVE' | 'SUSPENDED' | 'BANNED', reason?: string) {
  const user = await prisma.user.update({ where: { id: targetUserId }, data: { status } });
  const action: AdminActionType = status === 'BANNED' ? 'BAN' : status === 'SUSPENDED' ? 'SUSPEND' : 'APPROVE';
  await prisma.adminAction.create({ data: { adminUserId, targetType: 'User', targetId: targetUserId, action, reason } });
  return user;
}

export async function moderationQueue(page = 1, pageSize = 20) {
  // REJECTED here means auto-rejected by moderation (admin removals use REMOVED),
  // so surface those too — otherwise a wrongly auto-rejected review is unrecoverable.
  const where = { status: { in: ['PENDING', 'FLAGGED', 'REJECTED'] as ReviewStatus[] } };
  const [total, items] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: [{ riskScore: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { institution: { select: { name: true, slug: true } }, _count: { select: { reports: true } } },
    }),
  ]);
  return { total, page, pageSize, items: items.map((r) => ({ ...r, clarificationRequest: clarificationRequestOf(r) })) };
}

export async function moderateReviewAction(
  adminUserId: string,
  reviewId: string,
  action: 'APPROVE' | 'HIDE' | 'REMOVE' | 'REQUEST_CLARIFICATION',
  reason?: string,
) {
  const review = await prisma.review.findUnique({ where: { id: reviewId }, include: { institution: { select: { id: true, name: true, slug: true } } } });
  if (!review) throw AppError.notFound('Review not found');

  const statusMap: Record<typeof action, ReviewStatus> = {
    APPROVE: 'APPROVED',
    HIDE: 'FLAGGED',
    REMOVE: 'REMOVED',
    REQUEST_CLARIFICATION: 'PENDING',
  };
  if (action === 'REQUEST_CLARIFICATION' && !reason?.trim()) {
    throw AppError.badRequest('Tell the author what needs clarifying');
  }

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: {
      status: statusMap[action],
      moderationNotes: action === 'REQUEST_CLARIFICATION' ? `${CLARIFICATION_PREFIX}${reason!.trim()}` : reason,
    },
  });

  await prisma.adminAction.create({
    data: { adminUserId, targetType: 'Review', targetId: reviewId, action: action as AdminActionType, reason },
  });

  const collegeName = review.institution.name;
  if (action === 'APPROVE') {
    if (review.status !== 'APPROVED') {
      await notifyWithEmail({
        userId: review.userId,
        type: 'REVIEW_APPROVED',
        title: 'Your review is now live',
        body: `Your review of ${collegeName} was approved and published.`,
        link: `/college/${review.institution.slug}/reviews`,
        email: {
          paragraphs: [
            `Your review of ${collegeName} was approved and is now published on StudentReview.`,
            'Thanks for helping other students make a better-informed decision.',
          ],
          ctaLabel: 'See your review',
        },
      });
    }
  } else if (action === 'REQUEST_CLARIFICATION') {
    await notifyWithEmail({
      userId: review.userId,
      type: 'SYSTEM',
      title: 'A moderator has a question about your review',
      body: reason!.trim(),
      link: '/my-reviews',
      email: {
        paragraphs: [
          `Before your review of ${collegeName} can be published, a moderator needs a little more detail:`,
          `"${reason!.trim()}"`,
          'Open My Reviews, edit your review to address this, and it will go back to the moderator.',
        ],
        ctaLabel: 'Update your review',
      },
    });
  } else {
    await notify(review.userId, 'REVIEW_REJECTED', 'Your review required moderator action', reason, '/my-reviews');
  }

  if (action === 'APPROVE' && review.status !== 'APPROVED') {
    await notifySavedCollegeReviewers(review.institution.id, review.institution.name, review.institution.slug, review.userId);
  }

  return updated;
}

export async function listReports(status?: string, page = 1, pageSize = 20) {
  const where = status ? { status: status as never } : {};
  const [total, items] = await Promise.all([
    prisma.reviewReport.count({ where }),
    prisma.reviewReport.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { review: { select: { id: true, body: true, institution: { select: { name: true } } } } },
    }),
  ]);
  return { total, page, pageSize, items };
}

export async function dismissReport(adminUserId: string, reportId: string) {
  const report = await prisma.reviewReport.update({ where: { id: reportId }, data: { status: 'DISMISSED', resolvedAt: new Date() } });
  await prisma.adminAction.create({ data: { adminUserId, targetType: 'ReviewReport', targetId: reportId, action: 'DISMISS' } });
  return report;
}

// Q&A reports have no separate moderation-queue page the way reviews do
// (AdminReviewsPage) — so unlike dismissReport above, moderateQuestionAction/
// moderateAnswerAction below let an admin act on the underlying content
// directly from the same reports row, not just dismiss the complaint.
export async function listQuestionReports(status?: string, page = 1, pageSize = 20) {
  const where = status ? { status: status as never } : {};
  const [total, items] = await Promise.all([
    prisma.questionReport.count({ where }),
    prisma.questionReport.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { question: { select: { id: true, title: true, status: true, institution: { select: { name: true } } } } },
    }),
  ]);
  return { total, page, pageSize, items };
}

export async function dismissQuestionReport(adminUserId: string, reportId: string) {
  const report = await prisma.questionReport.update({ where: { id: reportId }, data: { status: 'DISMISSED', resolvedAt: new Date() } });
  await prisma.adminAction.create({ data: { adminUserId, targetType: 'QuestionReport', targetId: reportId, action: 'DISMISS' } });
  return report;
}

export async function moderateQuestionAction(adminUserId: string, questionId: string, action: 'APPROVE' | 'REMOVE', reason?: string) {
  const updated = await prisma.question.update({
    where: { id: questionId },
    data: { status: action === 'APPROVE' ? 'APPROVED' : 'REMOVED' },
  });
  await prisma.adminAction.create({ data: { adminUserId, targetType: 'Question', targetId: questionId, action, reason } });
  return updated;
}

export async function listAnswerReports(status?: string, page = 1, pageSize = 20) {
  const where = status ? { status: status as never } : {};
  const [total, items] = await Promise.all([
    prisma.answerReport.count({ where }),
    prisma.answerReport.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { answer: { select: { id: true, body: true, status: true, question: { select: { title: true } } } } },
    }),
  ]);
  return { total, page, pageSize, items };
}

export async function dismissAnswerReport(adminUserId: string, reportId: string) {
  const report = await prisma.answerReport.update({ where: { id: reportId }, data: { status: 'DISMISSED', resolvedAt: new Date() } });
  await prisma.adminAction.create({ data: { adminUserId, targetType: 'AnswerReport', targetId: reportId, action: 'DISMISS' } });
  return report;
}

export async function moderateAnswerAction(adminUserId: string, answerId: string, action: 'APPROVE' | 'REMOVE', reason?: string) {
  const updated = await prisma.answer.update({
    where: { id: answerId },
    data: { status: action === 'APPROVE' ? 'APPROVED' : 'REMOVED' },
  });
  await prisma.adminAction.create({ data: { adminUserId, targetType: 'Answer', targetId: answerId, action, reason } });
  return updated;
}

export async function createInstitution(input: {
  name: string;
  type: InstitutionType;
  city: string;
  state: string;
  establishedYear?: number;
  website?: string;
  description?: string;
  categoryId?: string;
}) {
  const slug = toSlug(input.name);
  const existing = await prisma.institution.findUnique({ where: { slug } });
  if (existing) throw AppError.conflict(`An institution with a matching slug ("${slug}") already exists`);

  return prisma.institution.create({
    data: {
      slug,
      name: input.name,
      type: input.type,
      establishedYear: input.establishedYear,
      website: input.website || undefined,
      description: input.description,
      categoryId: input.categoryId || undefined,
      locations: { create: { city: input.city, state: input.state, isPrimary: true } },
    },
    include: { locations: { where: { isPrimary: true }, take: 1 }, _count: { select: { reviews: true } } },
  });
}

// Replaces (or with file=null, removes) an institution's logo. The old image is
// deleted only after the new URL is saved, so the page never points at a
// missing file.
export async function setInstitutionLogo(adminUserId: string, institutionId: string, file: Express.Multer.File | null) {
  const existing = await prisma.institution.findUnique({ where: { id: institutionId }, select: { logoUrl: true } });
  if (!existing) throw AppError.notFound('Institution not found');

  const logoUrl = file ? await storeLogoImage(file) : null;
  const updated = await prisma.institution.update({ where: { id: institutionId }, data: { logoUrl }, select: { id: true, logoUrl: true } });
  await deleteLogoImage(existing.logoUrl);
  await prisma.adminAction.create({
    data: { adminUserId, targetType: 'Institution', targetId: institutionId, action: file ? 'APPROVE' : 'REMOVE', reason: file ? 'Logo updated' : 'Logo removed' },
  });
  return updated;
}

export async function updateInstitution(
  institutionId: string,
  input: {
    name: string;
    type: InstitutionType;
    city: string;
    state: string;
    establishedYear?: number | null;
    website?: string;
    description?: string;
    admissionProcess?: string;
    editorialOverview?: string;
    categoryId?: string | null;
    outreachEmail?: string;
  },
) {
  const existing = await prisma.institution.findUnique({ where: { id: institutionId }, include: { locations: { where: { isPrimary: true }, take: 1 } } });
  if (!existing) throw AppError.notFound('Institution not found');

  const primary = existing.locations[0];
  return prisma.institution.update({
    where: { id: institutionId },
    data: {
      name: input.name,
      type: input.type,
      establishedYear: input.establishedYear ?? null,
      website: input.website || null,
      description: input.description || null,
      admissionProcess: input.admissionProcess || null,
      editorialOverview: input.editorialOverview || null,
      categoryId: input.categoryId || null,
      ...(input.outreachEmail !== undefined ? { outreachEmail: parseOutreachEmails(input.outreachEmail).join(', ') || null } : {}),
      locations: primary
        ? { update: { where: { id: primary.id }, data: { city: input.city, state: input.state } } }
        : { create: { city: input.city, state: input.state, isPrimary: true } },
    },
    include: { locations: { where: { isPrimary: true }, take: 1 }, _count: { select: { reviews: true } } },
  });
}

export async function listCategories() {
  return prisma.institutionCategory.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { institutions: true } } },
  });
}

export async function createCategory(name: string) {
  const slug = toSlug(name);
  const existing = await prisma.institutionCategory.findUnique({ where: { slug } });
  if (existing) throw AppError.conflict(`A category with a matching slug ("${slug}") already exists`);
  return prisma.institutionCategory.create({ data: { name, slug } });
}

export async function listInstitutionsAdmin(page = 1, pageSize = 20, status?: 'PENDING' | 'APPROVED' | 'REJECTED', q?: string) {
  const term = q?.trim();
  const where = {
    ...(status ? { status } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: 'insensitive' as const } },
            { locations: { some: { city: { contains: term, mode: 'insensitive' as const } } } },
          ],
        }
      : {}),
  };
  const [total, items] = await Promise.all([
    prisma.institution.count({ where }),
    prisma.institution.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        locations: { where: { isPrimary: true }, take: 1 },
        _count: { select: { reviews: true } },
        submittedBy: { select: { username: true, email: true } },
      },
    }),
  ]);
  return { total, page, pageSize, items };
}

export async function setInstitutionHideFromListening(institutionId: string, hideFromListening: boolean) {
  return prisma.institution.update({ where: { id: institutionId }, data: { hideFromListening } });
}

export async function setInstitutionFeatured(institutionId: string, featured: boolean) {
  return prisma.institution.update({ where: { id: institutionId }, data: { featured } });
}

// Manual override for the "✓ Verified" badge, for colleges an admin has
// confirmed some other way (phone, official site, in person). Approving an
// organization claim still sets it too (organization.service decideClaim).
// Unverifying leaves `claimed` and any org membership untouched.
export async function setInstitutionVerified(adminUserId: string, institutionId: string, verified: boolean, reason?: string) {
  const institution = await prisma.institution.findUnique({ where: { id: institutionId }, select: { status: true } });
  if (!institution) throw AppError.notFound('Institution not found');
  if (verified && institution.status !== 'APPROVED') throw AppError.badRequest('Approve this college before verifying it');

  const updated = await prisma.institution.update({ where: { id: institutionId }, data: { verified } });
  await prisma.adminAction.create({
    data: { adminUserId, targetType: 'Institution', targetId: institutionId, action: verified ? 'APPROVE' : 'REVOKE', reason: reason ?? (verified ? 'Marked verified' : 'Verification removed') },
  });
  return updated;
}

export async function decideInstitutionSubmission(
  institutionId: string,
  adminUserId: string,
  decision: 'APPROVED' | 'REJECTED',
  reason?: string,
) {
  const institution = await prisma.institution.findUnique({ where: { id: institutionId } });
  if (!institution) throw AppError.notFound('Institution not found');
  if (institution.status !== 'PENDING') throw AppError.conflict('This submission has already been decided');

  const updated = await prisma.institution.update({
    where: { id: institutionId },
    data: { status: decision, rejectionReason: decision === 'REJECTED' ? reason : null },
  });

  await prisma.adminAction.create({
    data: {
      adminUserId,
      targetType: 'Institution',
      targetId: institutionId,
      action: decision === 'APPROVED' ? 'APPROVE' : 'REJECT',
      reason,
    },
  });

  if (institution.submittedByUserId) {
    if (decision === 'APPROVED') {
      await notifyWithEmail({
        userId: institution.submittedByUserId,
        type: 'INSTITUTION_APPROVED',
        title: 'Your college submission was approved',
        body: `${institution.name} is now live on StudentReview — you can write your review now.`,
        link: `/write-review?college=${institution.slug}`,
        email: {
          paragraphs: [
            `Thanks for adding ${institution.name} — it's been approved and is now live on StudentReview.`,
            "You can now continue with your review. Since it's new on the site, yours will be one of the first — it helps every student who looks it up next.",
          ],
          ctaLabel: 'Continue writing your review',
        },
      });
    } else {
      await notifyWithEmail({
        userId: institution.submittedByUserId,
        type: 'INSTITUTION_REJECTED',
        title: 'Your college submission was not approved',
        body: reason,
        link: '/write-review',
        email: {
          paragraphs: [
            `We weren't able to add ${institution.name} to StudentReview.`,
            ...(reason ? [`Reason: ${reason}`] : []),
            "It may already be listed under a different name — try searching for it before submitting again.",
          ],
          ctaLabel: 'Search colleges',
        },
      });
    }
  }

  return updated;
}

export async function listJobsAdmin(page = 1, pageSize = 20) {
  const [total, items] = await Promise.all([
    prisma.job.count(),
    prisma.job.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { institution: { select: { name: true, slug: true } } },
    }),
  ]);
  return { total, page, pageSize, items };
}

export async function listPaymentsAdmin(page = 1, pageSize = 20) {
  const [total, items] = await Promise.all([
    prisma.payment.count(),
    prisma.payment.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: { subscription: { include: { organizationProfile: { include: { institution: { select: { name: true, slug: true } } } } } } },
    }),
  ]);
  return { total, page, pageSize, items };
}

// Admin can take an inappropriate listing down (CLOSED), independent of the
// organization's own draft/publish workflow — this is a moderation action,
// not something the org dashboard exposes.
export async function setJobStatus(adminUserId: string, jobId: string, status: 'PUBLISHED' | 'CLOSED') {
  const job = await prisma.job.update({ where: { id: jobId }, data: { status } });
  await prisma.adminAction.create({
    data: { adminUserId, targetType: 'Job', targetId: jobId, action: status === 'CLOSED' ? 'HIDE' : 'APPROVE' },
  });
  return job;
}

// ───────────────────────── FAQs ─────────────────────────

export async function listFaqsAdmin() {
  return prisma.faq.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
}

export async function listPublishedFaqs() {
  return prisma.faq.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
}

export async function createFaq(input: { question: string; answer: string; order?: number; published?: boolean }) {
  return prisma.faq.create({ data: input });
}

export async function updateFaq(id: string, input: { question?: string; answer?: string; order?: number; published?: boolean }) {
  const faq = await prisma.faq.findUnique({ where: { id } });
  if (!faq) throw AppError.notFound('FAQ not found');
  return prisma.faq.update({ where: { id }, data: input });
}

export async function deleteFaq(id: string) {
  const faq = await prisma.faq.findUnique({ where: { id } });
  if (!faq) throw AppError.notFound('FAQ not found');
  await prisma.faq.delete({ where: { id } });
}

// ───────────────────────── Roles ─────────────────────────

export async function setUserRole(adminUserId: string, targetUserId: string, role: RoleName, grant: boolean) {
  if (targetUserId === adminUserId && role === 'ADMIN' && !grant) {
    throw AppError.badRequest('You cannot revoke your own ADMIN role');
  }

  const roleRow = await getOrCreateRole(role);
  if (grant) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: targetUserId, roleId: roleRow.id } },
      create: { userId: targetUserId, roleId: roleRow.id },
      update: {},
    });
  } else {
    await prisma.userRole.deleteMany({ where: { userId: targetUserId, roleId: roleRow.id } });
  }

  await prisma.adminAction.create({
    data: { adminUserId, targetType: 'User', targetId: targetUserId, action: grant ? 'APPROVE' : 'REMOVE', reason: `${grant ? 'Granted' : 'Revoked'} ${role}` },
  });

  return prisma.user.findUniqueOrThrow({
    where: { id: targetUserId },
    select: { id: true, username: true, email: true, roles: { select: { role: { select: { name: true } } } } },
  });
}

// ───────────────────────── Platform settings ─────────────────────────

export async function readPlatformSettings() {
  return getPlatformSettings();
}

export async function writePlatformSettings(adminUserId: string, input: PlatformSettingsInput) {
  const updated = await updatePlatformSettings(input);
  await prisma.adminAction.create({
    data: {
      adminUserId,
      targetType: 'PlatformSettings',
      targetId: 'singleton',
      action: 'APPROVE',
      reason: `Updated: ${Object.entries(input).map(([k, v]) => `${k}=${v}`).join(', ')}`,
    },
  });
  return updated;
}

// How many real, public student reviews each approved college has, so the
// team can see where outreach is needed. Only publicly visible EXPERIENCE
// reviews count — the same numbers students see on the college page.
export const REVIEW_COVERAGE_TARGET = 7;

export async function reviewCoverage(q?: string) {
  const [institutions, grouped, verifiedGrouped, latest] = await Promise.all([
    prisma.institution.findMany({
      where: { status: 'APPROVED', ...(q ? { name: { contains: q, mode: 'insensitive' as const } } : {}) },
      select: { id: true, slug: true, name: true, featured: true, locations: { where: { isPrimary: true }, take: 1, select: { city: true, state: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.review.groupBy({ by: ['institutionId'], where: { ...publicReviewWhere(), type: 'EXPERIENCE' }, _count: { _all: true } }),
    prisma.review.groupBy({ by: ['institutionId'], where: { ...publicReviewWhere(), type: 'EXPERIENCE', verifiedStudent: true }, _count: { _all: true } }),
    prisma.review.groupBy({ by: ['institutionId'], where: { ...publicReviewWhere(), type: 'EXPERIENCE' }, _max: { createdAt: true } }),
  ]);
  const counts = new Map(grouped.map((g) => [g.institutionId, g._count._all]));
  const verified = new Map(verifiedGrouped.map((g) => [g.institutionId, g._count._all]));
  const lastAt = new Map(latest.map((g) => [g.institutionId, g._max.createdAt]));

  const items = institutions
    .map((inst) => ({
      id: inst.id,
      slug: inst.slug,
      name: inst.name,
      location: inst.locations[0] ?? null,
      reviewCount: counts.get(inst.id) ?? 0,
      verifiedCount: verified.get(inst.id) ?? 0,
      lastReviewAt: lastAt.get(inst.id) ?? null,
    }))
    // Furthest from target first, so the list reads as an outreach to-do.
    .sort((a, b) => a.reviewCount - b.reviewCount || a.name.localeCompare(b.name));

  return {
    target: REVIEW_COVERAGE_TARGET,
    totals: {
      institutions: items.length,
      atTarget: items.filter((i) => i.reviewCount >= REVIEW_COVERAGE_TARGET).length,
      withNoReviews: items.filter((i) => i.reviewCount === 0).length,
    },
    items,
  };
}
