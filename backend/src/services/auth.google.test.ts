import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
  },
  refreshToken: { create: vi.fn(), updateMany: vi.fn() },
}));

vi.mock('../config/prisma.js', () => ({ prisma: db }));
vi.mock('./role.util.js', () => ({ getOrCreateRole: vi.fn(async () => ({ id: 'role-student' })) }));
vi.mock('./email.service.js', () => ({ sendEmail: vi.fn() }));

import { loginWithGoogle } from './auth.service.js'; // vi.mock calls above are hoisted before this import

const identity = { sub: 'g-123', email: 'asha@example.com', emailVerified: true };
const active = (extra: Record<string, unknown> = {}) => ({ id: 'u1', username: 'asha', email: 'asha@example.com', status: 'ACTIVE', emailVerifiedAt: new Date(), ...extra });

beforeEach(() => {
  vi.clearAllMocks();
  db.user.findUniqueOrThrow.mockResolvedValue({ ...active(), roles: [{ role: { name: 'STUDENT' } }] });
  db.user.update.mockImplementation(async ({ data }: { data: object }) => ({ ...active(), ...data }));
  db.user.create.mockImplementation(async ({ data }: { data: object }) => ({ id: 'new', status: 'ACTIVE', ...data }));
});

describe('loginWithGoogle', () => {
  it('signs in an account already linked to this Google ID', async () => {
    db.user.findUnique.mockResolvedValueOnce(active({ googleId: 'g-123' }));
    const res = await loginWithGoogle(identity);
    expect(res.accessToken).toBeTruthy();
    expect(db.user.create).not.toHaveBeenCalled();
    expect(db.user.findFirst).not.toHaveBeenCalled();
  });

  it('links an existing verified email account and keeps its password', async () => {
    db.user.findUnique.mockResolvedValueOnce(null);
    db.user.findFirst.mockResolvedValueOnce(active());
    await loginWithGoogle(identity);
    const data = db.user.update.mock.calls[0][0].data;
    expect(data.googleId).toBe('g-123');
    expect(data.passwordHash).toBeUndefined();
    expect(db.refreshToken.updateMany).not.toHaveBeenCalled();
  });

  it('drops the password and sessions when linking an unverified email account', async () => {
    db.user.findUnique.mockResolvedValueOnce(null);
    db.user.findFirst.mockResolvedValueOnce(active({ emailVerifiedAt: null }));
    await loginWithGoogle(identity);
    const data = db.user.update.mock.calls[0][0].data;
    expect(data.passwordHash).toEqual(expect.any(String));
    expect(data.emailVerifiedAt).toBeInstanceOf(Date);
    expect(db.refreshToken.updateMany).toHaveBeenCalled();
  });

  it('creates a verified student account with an anonymous username', async () => {
    db.user.findUnique.mockResolvedValue(null); // googleId lookup and username checks
    db.user.findFirst.mockResolvedValueOnce(null);
    await loginWithGoogle(identity);
    const data = db.user.create.mock.calls[0][0].data;
    expect(data.username).toMatch(/^student_[0-9a-f]{8}$/);
    expect(data.email).toBe('asha@example.com');
    expect(data.googleId).toBe('g-123');
    expect(data.emailVerifiedAt).toBeInstanceOf(Date);
    expect(data.roles.create[0].roleId).toBe('role-student');
  });

  it('refuses unverified Google emails and inactive accounts', async () => {
    await expect(loginWithGoogle({ ...identity, emailVerified: false })).rejects.toThrow(/not verified/);
    db.user.findUnique.mockResolvedValueOnce(active({ googleId: 'g-123', status: 'SUSPENDED' }));
    await expect(loginWithGoogle(identity)).rejects.toThrow(/not active/);
  });
});
