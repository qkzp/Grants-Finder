import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthPage, SignInForm } from "@/components/auth-forms";
import { accountMail } from "@/lib/auth-mail";
import { getUser } from "@/lib/session";

// The session is read per request, so it streams behind Suspense (Cache Components).
async function Gate() {
  // Pending and disabled accounts get their status page, not the grant list.
  const user = await getUser();
  if (user) redirect(user.status === "approved" ? "/" : "/pending");
  return <SignInForm mail={accountMail() !== null} />;
}

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function Page() {
  return (
    <AuthPage>
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
    </AuthPage>
  );
}
