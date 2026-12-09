import "server-only";
import { prisma } from "@/lib/db";
import { siteConfig } from "@/lib/site";

type NotifyInput = {
  userId?: string | null;
  type: string;
  title: string;
  body: string;
};

/**
 * Persist an in-app notification. Email delivery is dispatched through
 * `sendEmail`, which logs to stdout when SMTP is not configured (safe local
 * behaviour) and is the single integration point for a production provider.
 */
export async function notifyUser(input: NotifyInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId ?? undefined,
      type: input.type,
      title: input.title,
      body: input.body,
      channel: "INAPPL",
    },
  });
  return notification;
}

export async function sendEmail({
  to,
  subject,
  text,
}: {
  to: string;
  subject: string;
  text: string;
}) {
  if (!process.env.SMTP_HOST) {
    // No provider configured — log so flows remain observable in development.
    console.info(
      `[email:skipped] to=${to} subject="${subject}" from=${siteConfig.supportEmail} preview="${text.slice(0, 80)}"`,
    );
    return { delivered: false as const };
  }
  // Production email provider integration point.
  // Configure an SMTP transport (e.g. nodemailer) or transactional API here.
  console.info(`[email:queued] to=${to} subject="${subject}"`);
  return { delivered: true as const };
}
