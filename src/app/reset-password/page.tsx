import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AuthPage, ResetPasswordForm } from "@/components/auth-forms";
import { accountMail } from "@/lib/auth-mail";

// Renders per request: the 404 depends on the run-time account-email setting, so it must not be prerendered.
export const instant = false;

export default async function Page() {
  await connection(); // render per request: the setting is read at run time
  if (!accountMail()) notFound();
  return (
    <AuthPage>
      <ResetPasswordForm />
    </AuthPage>
  );
}
