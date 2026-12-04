"use client";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { claimAdminAction, type ClaimState } from "@/app/pending/actions";
import { authClient } from "./auth-client";
import s from "./auth-forms.module.css";

const explain = (error: { status: number; message?: string }) =>
  error.status === 429
    ? "Too many tries. Wait a minute."
    : error.status >= 500
      ? "Something went wrong on the server. Try again in a minute."
      : error.message || "That didn't work. Check the details and try again.";

/** Shared page frame for sign-in, pending and reset-password. */
export function AuthPage({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <main className={s.page}>
      <section className={s.card} aria-labelledby={title ? "auth-title" : undefined}>
        <p className={s.brand}>Grants Finder · Sponsorship tracker</p>
        {title && <h1 id="auth-title" className={s.heading}>{title}</h1>}
        {children}
      </section>
    </main>
  );
}

/** `mail`: account email is switched on (address confirmation and "forgot password"). */
export function SignInForm({ mail = false }: { mail?: boolean }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [notice, setNotice] = useState("");
  const [unconfirmed, setUnconfirmed] = useState("");
  // Read once on first render (client only); no setState in an effect.
  const [confirmToken] = useState(() => {
    if (typeof window === "undefined" || !mail) return "";
    return new URLSearchParams(window.location.hash.slice(1)).get("confirm") ?? "";
  });

  useEffect(() => {
    // Take it out of the address bar and history once read.
    if (confirmToken) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [confirmToken]);

  function switchTo(view: "sign-in" | "create" | "forgot") {
    setCreating(view === "create");
    setForgot(view === "forgot");
    setError("");
    setNotice("");
    setUnconfirmed("");
  }

  async function resend() {
    setPending(true);
    const result = await authClient.sendVerificationEmail({ email: unconfirmed });
    setPending(false);
    if (result.error) return setError(explain(result.error));
    switchTo("sign-in");
    setNotice("A new confirmation link is on its way. Check your spam folder too.");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    setPending(true);
    setError("");
    setNotice("");
    setUnconfirmed("");
    let result;
    try {
      result = creating
        ? await authClient.signUp.email({ email, password, name: String(data.get("name")).trim() })
        : await authClient.signIn.email(
            { email, password },
            confirmToken ? { headers: { "x-confirm-token": confirmToken } } : undefined,
          );
    } catch {
      setPending(false);
      setError("Could not reach the server. Check your connection and try again.");
      return;
    }
    setPending(false);
    if (result.error) {
      setError(explain(result.error));
      if (mail && result.error.code === "EMAIL_NOT_VERIFIED") setUnconfirmed(email);
      return;
    }
    if (mail && creating) {
      // The same words whether or not the address already had an account.
      switchTo("sign-in");
      setNotice("Check your email for a confirmation link, then sign in. If you already had an account, sign in or reset your password.");
      return;
    }
    // New accounts are pending until an admin approves them. /pending explains that and sends approved users on to "/".
    const status = (result.data?.user as { status?: string } | undefined)?.status;
    router.push(status === "approved" ? "/" : "/pending");
    router.refresh();
  }

  if (forgot) return <ForgotPasswordForm back={() => switchTo("sign-in")} />;

  return (
    <>
      <h2 className={s.heading}>{creating ? "Create your account" : "Sign in"}</h2>
      {notice && <p className={`${s.message} ${s.ok}`} role="status">{notice}</p>}
      {confirmToken && !notice && !creating && (
        <p className={`${s.message} ${s.ok}`} role="status">
          Sign in to confirm your email address. If you did not choose the password, use &quot;Forgot your password?&quot;.
        </p>
      )}
      <form onSubmit={submit} className={s.form}>
        {creating && (
          <label className={s.label}>
            Your name
            <input className={s.input} name="name" required autoComplete="name" maxLength={100} />
          </label>
        )}
        <label className={s.label}>
          Email
          <input className={s.input} name="email" type="email" required autoComplete="email" />
        </label>
        <label className={s.label}>
          Password{creating ? " (at least 10 characters)" : ""}
          <input
            className={s.input}
            name="password"
            type="password"
            required
            minLength={creating ? 10 : 1}
            autoComplete={creating ? "new-password" : "current-password"}
          />
        </label>
        {error && <p className={`${s.message} ${s.error}`} role="alert">{error}</p>}
        <button className={s.button} disabled={pending}>
          {pending ? "Working…" : creating ? "Create account" : "Sign in"}
        </button>
      </form>
      {unconfirmed && (
        <button type="button" className={s.quiet} disabled={pending} onClick={resend}>
          Send the confirmation email again
        </button>
      )}
      <button type="button" className={s.quiet} onClick={() => switchTo(creating ? "sign-in" : "create")}>
        {creating ? "I already have an account" : "Create an account"}
      </button>
      {!creating &&
        (mail ? (
          <button type="button" className={s.quiet} onClick={() => switchTo("forgot")}>Forgot your password?</button>
        ) : (
          <p className={s.muted}>Forgot your password? Ask an admin for a temporary one.</p>
        ))}
    </>
  );
}

function ForgotPasswordForm({ back }: { back: () => void }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    setPending(true);
    const result = await authClient.requestPasswordReset({ email });
    setPending(false);
    setMessage(
      result.error
        ? { ok: false, text: explain(result.error) }
        : { ok: true, text: "If there is an account for that address, a reset link is on its way. Check your spam folder too." },
    );
  }

  return (
    <>
      <h2 className={s.heading}>Reset your password</h2>
      <form onSubmit={submit} className={s.form}>
        <label className={s.label}>
          Email
          <input className={s.input} name="email" type="email" required autoComplete="email" />
        </label>
        {message && (
          <p className={`${s.message} ${message.ok ? s.ok : s.error}`} role="status">{message.text}</p>
        )}
        <button className={s.button} disabled={pending}>{pending ? "Working…" : "Send reset link"}</button>
      </form>
      <button type="button" className={s.quiet} onClick={back}>Back to sign in</button>
      <p className={s.muted}>No email? An admin can give you a temporary password.</p>
    </>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  // Read the token once, on first render (client only), so no setState is needed in an effect.
  const [token] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    // Take it out of the address bar and history once read.
    if (token) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [token]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPassword = String(new FormData(event.currentTarget).get("password"));
    setPending(true);
    setError("");
    const result = await authClient.resetPassword({ newPassword, token });
    setPending(false);
    if (!result.error) return setDone(true);
    setError(
      result.error.code === "INVALID_TOKEN"
        ? "This link has expired or was already used. Ask for a new one."
        : explain(result.error),
    );
  }

  return (
    <>
      <h1 id="auth-title" className={s.heading}>Choose a new password</h1>
      {done ? (
        <p className={`${s.message} ${s.ok}`} role="status">Password changed. You have been signed out everywhere.</p>
      ) : token === "" ? (
        <p className={`${s.message} ${s.error}`} role="alert">
          Open this page from the link in your email. If it has expired, ask for a new one.
        </p>
      ) : (
        <form onSubmit={submit} className={s.form}>
          <label className={s.label}>
            New password (at least 10 characters)
            <input
              className={s.input}
              name="password"
              type="password"
              required
              minLength={10}
              maxLength={128}
              autoComplete="new-password"
            />
          </label>
          {error && <p className={`${s.message} ${s.error}`} role="alert">{error}</p>}
          <button className={s.button} disabled={pending || !token}>{pending ? "Working…" : "Set password"}</button>
        </form>
      )}
      <button
        type="button"
        className={s.quiet}
        onClick={() => {
          router.push("/sign-in");
          router.refresh();
        }}
      >
        Go to sign in
      </button>
    </>
  );
}

/** Security fix 3: admins see whether an address was confirmed before they approve the account. */
export function UnconfirmedWarning() {
  return (
    <p className={`${s.message} ${s.warn}`} role="note">
      This address has not been confirmed. Approve only if you know this person.
    </p>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className={s.quiet}
      onClick={async () => {
        await authClient.signOut();
        router.push("/sign-in");
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}

/** Setup form: works only while no admin exists. */
export function ClaimAdminForm() {
  const [state, action, pending] = useActionState<ClaimState, FormData>(claimAdminAction, {});
  return (
    <form action={action} className={s.form}>
      <label className={s.label}>
        Setup code
        <input className={s.input} name="code" type="password" required autoComplete="off" />
      </label>
      {state.error && <p className={`${s.message} ${s.error}`} role="alert">{state.error}</p>}
      {state.done && <p className={`${s.message} ${s.ok}`} role="status">You are the first admin. Reload to continue.</p>}
      <button className={s.button} disabled={pending}>{pending ? "Working…" : "Become the first admin"}</button>
    </form>
  );
}

export function ChangePassword() {
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const result = await authClient.changePassword({
      currentPassword: String(data.get("current")),
      newPassword: String(data.get("next")),
      revokeOtherSessions: true,
    });
    if (result.error) setMessage({ ok: false, text: result.error.message ?? "That didn't work." });
    else {
      form.reset();
      setMessage({ ok: true, text: "Password changed." });
    }
  }
  return (
    <form onSubmit={submit} className={s.form}>
      <label className={s.label}>
        Current password
        <input className={s.input} name="current" type="password" required autoComplete="current-password" />
      </label>
      <label className={s.label}>
        New password
        <input className={s.input} name="next" type="password" required minLength={10} autoComplete="new-password" />
      </label>
      <button className={s.quiet}>Change password</button>
      {message && <p className={`${s.message} ${message.ok ? s.ok : s.error}`}>{message.text}</p>}
    </form>
  );
}
