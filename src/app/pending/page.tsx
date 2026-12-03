import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthPage, ClaimAdminForm, SignOutButton } from "@/components/auth-forms";
import { hasAdmin, setupCode } from "@/lib/auth-setup";
import { accountMail } from "@/lib/auth-mail";
import { getPrisma } from "@/lib/prisma";
import { getUser, type SessionUser } from "@/lib/session";
import s from "@/components/auth-forms.module.css";

function Step({ title, state, done, children }: { title: string; state: string; done?: boolean; children?: React.ReactNode }) {
  return (
    <li className={s.step}>
      <div className={s.stepHead}>
        <span>{title}</span>
        <span className={`${s.badge} ${done ? s.badgeDone : ""}`}>{state}</span>
      </div>
      {children && <p className={s.muted}>{children}</p>}
    </li>
  );
}

function SignedInAs({ user }: { user: SessionUser }) {
  return (
    <div className={s.identity}>
      <p className={s.muted}>Signed in as {user.email}. Wrong address? Sign out and create a new account.</p>
      <SignOutButton />
    </div>
  );
}

const checkAgain = (
  <a className={s.button} href="/pending">Check again</a>
);

async function Content() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  if (user.status === "approved") redirect("/");

  if (user.status === "disabled") {
    return (
      <>
        <h1 className={s.heading}>Your access is turned off</h1>
        <p className={s.text}>
          You cannot see the tracker with this account. If you think this is a mistake, ask an admin in your group to turn it back on.
        </p>
        {checkAgain}
        <SignedInAs user={user} />
      </>
    );
  }

  const prisma = getPrisma();

  if (!(await hasAdmin(prisma))) {
    return (
      <>
        <h1 className={s.heading}>Finish setting up</h1>
        <p className={s.text}>
          No admin exists yet. Enter the setup code you chose when deploying. The first admin approves everyone else.
        </p>
        {setupCode() ? (
          <ClaimAdminForm />
        ) : (
          <p className={`${s.message} ${s.error}`} role="alert">
            Set ADMIN_SETUP_CODE (at least 12 characters) in your deployment settings, then redeploy.
          </p>
        )}
        <p className={s.muted}>Not the person setting this up? Wait until they have finished, then reload this page.</p>
        <SignedInAs user={user} />
      </>
    );
  }

  // Only whether account email is on is used; the settings themselves are never shown.
  const mailOn = accountMail() !== null;
  const confirmed = mailOn ? user.emailVerified : false;
  const approval = mailOn ? 3 : 2;

  return (
    <>
      <h1 className={s.heading}>Waiting for approval</h1>
      <p className={s.text}>Your account is made. An admin needs to let you in before you can see anything.</p>
      {mailOn && !confirmed && (
        <p className={`${s.message} ${s.warn}`} role="status">
          Your email address is not confirmed yet. Open the link in the confirmation email (check spam too).
        </p>
      )}
      <ol className={s.steps}>
        <Step title="1. Create your account" state="Done" done />
        {mailOn && (
          <Step title="2. Confirm your email" state={confirmed ? "Done" : "Not confirmed"} done={confirmed}>
            {confirmed
              ? null
              : "If you got a confirmation email, open the link in it. If you are asked to confirm when you next sign in, you can send a new link from there."}
          </Step>
        )}
        <Step title={`${approval}. An admin approves you`} state="Waiting">
          Tell an admin in your group that you signed up, and which email you used. The app does not message you when they approve you.
        </Step>
        <Step title={`${approval + 1}. Start using the tracker`} state="After approval" />
      </ol>
      {checkAgain}
      <SignedInAs user={user} />
    </>
  );
}

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function Page() {
  return (
    <AuthPage>
      <Suspense fallback={null}>
        <Content />
      </Suspense>
    </AuthPage>
  );
}
