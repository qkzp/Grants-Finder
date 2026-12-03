import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AuthPage, ResetPasswordForm } from "@/components/auth-forms";
import { accountMail } from "@/lib/auth-mail";

export default async function Page() {
  await connection(); // render per request: the setting is read at run time
  if (!accountMail()) notFound();
  return (
    <AuthPage>
      <ResetPasswordForm />
    </AuthPage>
  );
}
