/**
 * Sign-in and account screen, shown at #/account and in place of team pages until signed in.
 * Nothing here changes the hash, so an invite link is still there after sign-in.
 */
import { useEffect, useState, type FormEvent } from "react";
import { signInWithGoogle, signOutNow } from "../firebase";
import type { Session } from "../session";
import { ErrorNote, useAction } from "../ui/action";
import styles from "./AccountPage.module.css";
import { createAccount, resendLink, sendReset, signIn, signUpLinkSent } from "./api";

export function AccountPage({ session }: { session: Session }) {
  return <div className={styles.page}>{content(session)}</div>;
}

function content(session: Session) {
  switch (session.state) {
    case "off":
      return (
        <>
          <h1>Sign in</h1>
          <p>
            Accounts are not switched on yet. The site owner has to add the Firebase web app settings in
            {" "}<code>src/firebase-config.ts</code> before anyone can sign in or join a team.
          </p>
          <p className="muted">The grant list works without an account. <a className={styles.link} href="#/">Back to the grant list</a></p>
        </>
      );
    case "loading":
      return <p className="muted" role="status">Loading…</p>;
    case "error":
      return <LoadError message={session.message} />;
    case "signed-out":
      return <SignedOut />;
    case "unverified":
      return <Unverified key={session.user.uid} session={session} />;
    case "signed-in":
      return (
        <>
          <h1>Account</h1>
          <p>
            <strong>{session.account.name}</strong>
            <br />
            {session.account.email}
          </p>
          <p><a className={styles.link} href="#/teams">Your teams</a></p>
          <SignOut />
        </>
      );
  }
}

function SignOut() {
  const action = useAction();
  return (
    <>
      <button disabled={action.busy} onClick={() => action.run(signOutNow)}>Sign out</button>
      <ErrorNote message={action.error} />
    </>
  );
}

function LoadError({ message }: { message: string }) {
  return (
    <>
      <h1>Account</h1>
      <p>Your account could not be loaded.</p>
      <ErrorNote message={message} />
      <div className="row">
        <button className="primary" onClick={() => location.reload()}>Try again</button>
        <SignOut />
      </div>
    </>
  );
}

type Mode = "sign-in" | "create" | "reset";

interface FormProps {
  email: string;
  setEmail: (email: string) => void;
  /** True once the person has switched screens, so focus follows them. */
  focus: boolean;
}

function SignedOut() {
  const [chosen, setMode] = useState<Mode | null>(null);
  const [email, setEmail] = useState("");
  const mode = chosen ?? "sign-in";
  const props: FormProps = { email, setEmail, focus: chosen !== null };

  return (
    <>
      <h1>{mode === "create" ? "Create account" : mode === "reset" ? "Reset password" : "Sign in"}</h1>
      {location.hash.startsWith("#/teams") && <p className="muted">Sign in to continue to teams.</p>}
      {mode === "create" ? <CreateForm {...props} />
        : mode === "reset" ? <ResetForm {...props} />
        : <SignInForm {...props} onForgot={() => setMode("reset")} />}
      {mode !== "reset" && <Google />}
      <p>
        <button type="button" className={styles.switch} onClick={() => setMode(mode === "sign-in" ? "create" : "sign-in")}>
          {mode === "sign-in" ? "Create account" : "Back to sign in"}
        </button>
      </p>
    </>
  );
}

function Google() {
  const action = useAction();
  return (
    <div className={styles.google}>
      <button type="button" disabled={action.busy} onClick={() => action.run(signInWithGoogle)}>
        Continue with Google
      </button>
      <ErrorNote message={action.error} />
    </div>
  );
}

function EmailField({ email, setEmail, autoFocus }: Omit<FormProps, "focus"> & { autoFocus: boolean }) {
  return (
    <label>
      Email
      <input name="email" type="email" autoComplete="email" required autoFocus={autoFocus}
        value={email} onChange={(e) => setEmail(e.target.value)} />
    </label>
  );
}

function SignInForm({ email, setEmail, focus, onForgot }: FormProps & { onForgot: () => void }) {
  const action = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    action.run(() => signIn(email.trim(), password));
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <EmailField email={email} setEmail={setEmail} autoFocus={focus} />
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <ErrorNote message={action.error} />
      <button className="primary" disabled={action.busy}>Sign in</button>
      <button type="button" className={styles.text} onClick={onForgot}>Forgot password?</button>
    </form>
  );
}

function CreateForm({ email, setEmail, focus }: FormProps) {
  const action = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (field: string) => String(form.get(field) ?? "");
    action.run(async () => {
      const name = text("name").trim();
      if (!name) throw new Error("Enter your name.");
      if (text("password") !== text("confirm")) throw new Error("The passwords do not match.");
      await createAccount(name, email.trim(), text("password"));
    });
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label>
        Name
        <input name="name" autoComplete="name" required maxLength={100} autoFocus={focus} />
      </label>
      <EmailField email={email} setEmail={setEmail} autoFocus={false} />
      <label>
        Password (at least 8 characters)
        <input name="password" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      <label>
        Confirm password
        <input name="confirm" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      <ErrorNote message={action.error} />
      <button className="primary" disabled={action.busy}>Create account</button>
    </form>
  );
}

function ResetForm({ email, setEmail, focus }: FormProps) {
  const action = useAction();
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(false);
    if (await action.run(() => sendReset(email.trim()))) setSent(true);
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <EmailField email={email} setEmail={setEmail} autoFocus={focus} />
      <ErrorNote message={action.error} />
      <button className="primary" disabled={action.busy}>Send reset link</button>
      <p role="status">
        {sent && "If that email has an account, a reset link is on its way. Check your spam folder too."}
      </p>
    </form>
  );
}

function Unverified({ session }: { session: Extract<Session, { state: "unverified" }> }) {
  const action = useAction();
  const [sendFailed, setSendFailed] = useState(false);
  const [note, setNote] = useState("");
  const email = session.user.email ?? "your email address";

  useEffect(() => {
    let current = true;
    signUpLinkSent(session.user.email ?? "")?.then((sent) => current && setSendFailed(!sent));
    return () => {
      current = false;
    };
  }, [session.user]);

  async function check() {
    setNote("");
    await action.run(async () => {
      if (!(await session.refresh())) setNote("Your email is not confirmed yet.");
    });
  }

  async function resend() {
    setNote("");
    if (await action.run(() => resendLink(session.user))) {
      setSendFailed(false);
      setNote("Link sent.");
    }
  }

  return (
    <>
      <h1>Check your email</h1>
      {sendFailed ? (
        <p className="error" role="alert">
          The verification link could not be sent to {email}. Choose “Send the link again”.
        </p>
      ) : (
        <p>We sent a verification link to <strong>{email}</strong>. Open it, then come back here.</p>
      )}
      <p className="muted">Not there? Check your spam folder.</p>
      <div className={styles.form}>
        <button className="primary" disabled={action.busy} onClick={check}>I've clicked the link</button>
        <button disabled={action.busy} onClick={resend}>Send the link again</button>
        <ErrorNote message={action.error} />
        <p role="status">{note}</p>
        <SignOut />
      </div>
    </>
  );
}
