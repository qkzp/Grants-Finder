import { Suspense } from "react";
import { addOrganization } from "@/app/sponsors/actions";
import { ActionForm } from "@/components/sponsors/action-form";
import { requirePage } from "@/lib/session";

export default function NewCompany({ searchParams }: { searchParams: Promise<{ name?: string }> }) {
  return (
    <>
      <h1>Add a company</h1>
      <p className="muted">It is checked against everything already on the list before it is saved.</p>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <NewCompanyForm searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewCompanyForm({ searchParams }: { searchParams: Promise<{ name?: string }> }) {
  await requirePage();
  const { name = "" } = await searchParams;
  return (
    <ActionForm action={addOrganization} submit="Add company" className="panel">
      <div className="fields">
        <label>Company name<input name="name" required defaultValue={name.slice(0, 200)} maxLength={200} /></label>
        <label>Website<input name="website" maxLength={500} placeholder="example.com" /></label>
        <label>Contact name<input name="contactName" maxLength={200} /></label>
        <label>Contact email<input name="contactEmail" type="email" /></label>
        <label>Contact phone<input name="contactPhone" type="tel" maxLength={60} /></label>
        <label>Contact role<input name="contactTitle" maxLength={200} /></label>
        <label className="wide">Notes
          <textarea name="notes" rows={6} maxLength={4000} placeholder="Program details, who can apply, links starting with https://" />
        </label>
      </div>
      <label className="check"><input type="checkbox" name="claim" defaultChecked /> I’m handling this one (claim it)</label>
    </ActionForm>
  );
}
