// Files one waiting email under a company. Must sit inside <EmailCompanies>.
import { fileEmail } from "@/app/sponsors/actions";
import { ActionForm } from "./action-form";
import { CompanyPicker } from "./email-company-picker";

export function EmailFileForm({ id, addresses, subject }: { id: string; addresses: string; subject: string }) {
  return (
    <ActionForm action={fileEmail} submit="File it">
      <input type="hidden" name="id" value={id} />
      <CompanyPicker addresses={addresses} subject={subject} />
      <label>This email is
        <select name="status">
          <option value="contacted">Our message to them</option>
          <option value="replied">Their reply</option>
        </select>
      </label>
    </ActionForm>
  );
}
