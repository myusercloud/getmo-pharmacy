"use server";

import { createHash, randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import {
  clearSessionCookie,
  hashPassword,
  isStaff,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validations";
import { sendEmail } from "@/lib/notifications";
import { siteConfig } from "@/lib/site";

export type AuthState = { error?: string; success?: string } | null;

function safeNext(next?: string | null) {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return null;
}

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const h = await headers();
  const limit = rateLimit(clientKey(h, "register"), 8, 300);
  if (!limit.allowed) return { error: "Too many attempts. Please try again later." };

  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  const { name, email, password, phone } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists. Please sign in." };
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      passwordHash: await hashPassword(password),
      role: "CUSTOMER",
    },
  });

  await setSessionCookie(user);
  redirect("/account");
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const h = await headers();
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  const { email, password } = parsed.data;

  // Rate limit per IP + email so one account cannot lock out everyone behind
  // a shared IP, and test runs with different users do not collide.
  const limit = rateLimit(`${clientKey(h, "login")}:${email}`, 10, 300);
  if (!limit.allowed) return { error: "Too many attempts. Please try again later." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.deletedAt || !user.isActive) {
    return { error: "Invalid email or password." };
  }
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { error: "Invalid email or password." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  await setSessionCookie(user);

  const next = safeNext(parsed.data.next);
  // Default destination is the catalogue. Only honour an explicit, safe
  // continuation path; never bounce sign-ins straight to the account page,
  // and never send a customer to an admin path.
  const nextAllowed =
    next &&
    !next.startsWith("/account") &&
    (!next.startsWith("/admin") || isStaff(user.role));
  if (nextAllowed) redirect(next!);
  redirect("/products");
}

export async function logoutAction() {
  await clearSessionCookie();
  // Invalidate the client router cache so the storefront header re-renders as
  // a guest immediately instead of showing the previous signed-in state.
  revalidatePath("/", "layout");
  redirect("/login?signedout=1");
}

export async function forgotPasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter a valid email." };
  }
  const { email } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success to avoid account enumeration.
  if (user && !user.deletedAt) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    const link = `${siteConfig.url}/reset-password?token=${token}`;
    await sendEmail({
      to: email,
      subject: "Reset your Getmo Homecare password",
      text: `Use this link within 1 hour to reset your password: ${link}\n\nIf you did not request this, you can ignore this email.`,
    });
    if (process.env.NODE_ENV !== "production") {
      console.info(`[dev] password reset link for ${email}: ${link}`);
    }
  }

  return {
    success:
      "If an account exists for that email, a password reset link has been sent.",
  };
}

export async function resetPasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  const { token, password } = parsed.data;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { error: "This reset link is invalid or has expired." };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash: await hashPassword(password) },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.updateMany({
      where: { userId: record.userId, usedAt: null },
      data: { usedAt: new Date() },
    }),
  ]);

  return { success: "Password updated. You can now sign in." };
}
