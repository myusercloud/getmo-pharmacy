"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import {
  loginAction,
  registerAction,
  forgotPasswordAction,
  resetPasswordAction,
  type AuthState,
} from "@/actions/auth";

function Message({ state }: { state: AuthState }) {
  if (!state?.error && !state?.success) return null;
  const isError = !!state.error;
  return (
    <div
      role="alert"
      className={
        isError
          ? "animate-shake flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          : "flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700"
      }
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
      )}
      <span>{state.error ?? state.success}</span>
    </div>
  );
}

const inputClass =
  "h-11 w-full rounded-lg border border-ink-200 px-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    loginAction,
    null,
  );
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <Message state={state} />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink-700">
          Email address
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="text-xs font-medium text-ink-700">
            Password
          </label>
          <Link href="/forgot-password" className="text-xs font-medium text-brand-700 hover:underline">
            Forgot?
          </Link>
        </div>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-xs text-ink-500">
        New to Getmo?{" "}
        <Link href="/register" className="font-semibold text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    registerAction,
    null,
  );
  return (
    <form action={action} className="space-y-4">
      <Message state={state} />
      <div>
        <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-ink-700">
          Full name
        </label>
        <input id="name" name="name" required autoComplete="name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="reg-email" className="mb-1.5 block text-xs font-medium text-ink-700">
          Email address
        </label>
        <input id="reg-email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-medium text-ink-700">
          Phone number (optional)
        </label>
        <input id="reg-phone" name="phone" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" className={inputClass} />
      </div>
      <div>
        <label htmlFor="reg-password" className="mb-1.5 block text-xs font-medium text-ink-700">
          Password
        </label>
        <input id="reg-password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
        <p className="mt-1 text-[11px] text-ink-400">
          At least 8 characters, including a letter and a number.
        </p>
      </div>
      <label className="flex items-start gap-2 text-xs leading-relaxed text-ink-600">
        <input type="checkbox" name="consent" required className="mt-0.5 size-4 rounded accent-brand-700" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="font-medium text-brand-700 underline">terms</Link> and{" "}
          <Link href="/privacy" className="font-medium text-brand-700 underline">privacy policy</Link>,
          including how my health data is handled.
        </span>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-xs text-ink-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    forgotPasswordAction,
    null,
  );
  return (
    <form action={action} className="space-y-4">
      <Message state={state} />
      <div>
        <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-medium text-ink-700">
          Email address
        </label>
        <input id="forgot-email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <p className="text-center text-xs text-ink-500">
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">Back to sign in</Link>
      </p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    resetPasswordAction,
    null,
  );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Message state={state} />
      <div>
        <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-ink-700">
          New password
        </label>
        <input id="new-password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Updating…" : "Reset password"}
      </button>
      {state?.success && (
        <Link href="/login" className="block text-center text-xs font-semibold text-brand-700 hover:underline">
          Continue to sign in
        </Link>
      )}
    </form>
  );
}
