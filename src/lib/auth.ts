import "server-only";
import bcrypt from "bcryptjs";
import { cache } from "react";
import { cookies } from "next/headers";
import type { Role, User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { roleCan, type Permission } from "@/lib/rbac";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/session";

export const STAFF_ROLES: Role[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "PHARMACIST",
  "ORDER_MANAGER",
  "INVENTORY_MANAGER",
];

export function isStaff(role?: Role | null) {
  return !!role && STAFF_ROLES.includes(role);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

/** Returns the signed session payload, or null. */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
});

/** Returns the full, live user record (respecting isActive / soft delete). */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user || !user.isActive || user.deletedAt) return null;
  return user;
});

export async function setSessionCookie(user: {
  id: string;
  email: string;
  name: string;
  role: Role;
}) {
  const token = await createSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("You must be signed in.", 401);
  return user;
}

export async function requireStaff() {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Sign in required.", 401);
  if (!isStaff(user.role)) throw new AuthError("Forbidden.", 403);
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireStaff();
  if (!roleCan(user.role, permission)) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }
  return user;
}
