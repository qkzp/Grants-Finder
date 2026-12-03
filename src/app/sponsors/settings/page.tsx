import { ChangePassword } from "@/components/auth-forms";
import { SettingsActionForm } from "@/components/sponsors/settings-action-form";
import { SettingsEmail } from "@/components/sponsors/settings-email";
import styles from "@/components/sponsors/settings-page.module.css";
import { SettingsSpreadsheets } from "@/components/sponsors/settings-spreadsheets";
import ui from "@/components/sponsors/settings-ui.module.css";
import { listMembers } from "@/lib/sponsors/admin";
import { sponsorDb } from "@/lib/sponsors/db";
import { formatMoney } from "@/lib/sponsors/money";
import { getSettings, listTiers } from "@/lib/sponsors/queries";
import { requirePage } from "@/lib/session";
import {
  addAliasAction, addTierAction, removeAliasAction, removeTierAction, resetPasswordAction, saveSettingsAction, setMemberAction,
} from "./actions";

type Member = { id: string; name: string; email: string; emailVerified: boolean; role: string; status: string; aliases: string[] };

function MemberButton({ userId, change, label, confirm }: { userId: string; change: string; label: string; confirm?: string }) {
  return (
    <SettingsActionForm action={setMemberAction} submit={label} tone="quiet" className={ui.inline} confirmText={confirm}>
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="change" value={change} />
    </SettingsActionForm>
  );
}

function AccessButtons({ member: m }: { member: Member }) {
  // An address nobody has confirmed: approving it needs a second look, so the admin is warned first.
  const approveConfirm = m.emailVerified
    ? undefined
    : `${m.name} has not confirmed ${m.email}. Approve this account only if you know this person. Approve anyway?`;
  return (
    <div className={ui.actions}>
      {m.status !== "approved" && <MemberButton userId={m.id} change="approve" label="Approve" confirm={approveConfirm} />}
      {m.status !== "disabled" && (
        <MemberButton userId={m.id} change="disable" label="Turn off access" confirm={`Turn off access for ${m.name}?`} />
      )}
      {m.status === "approved" && m.role === "member" && (
        <MemberButton userId={m.id} change="make-admin" label="Make admin" confirm={`Make ${m.name} an admin?`} />
      )}
      {m.role === "admin" && <MemberButton userId={m.id} change="make-member" label="Remove admin" />}
    </div>
  );
}

function VerifiedTag({ member: m }: { member: Member }) {
  if (m.emailVerified) return <span className={`${ui.status} ${ui.sponsored}`}>Email confirmed</span>;
  return (
    <span className={`${ui.status} ${ui.declined}`} role="note">
      Email not confirmed{m.status === "pending" ? ": check before approving" : ""}
    </span>
  );
}

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default async function Settings() {
  const user = await requirePage();
  const db = sponsorDb();
  const settings = await getSettings(db);
  const tiers = await listTiers(db);
  const admin = user.role === "admin";
  const members: Member[] = admin ? await listMembers(db) : [];
  const waiting = members.filter((m) => m.status === "pending").length;
  const unconfirmed = members.filter((m) => !m.emailVerified && m.status !== "disabled").length;

  return (
    <div className={ui.stack}>
      <h1>Settings</h1>
      <nav className={styles.jump} aria-label="On this page">
        <a href="#account">Your account</a>
        {admin && <a href="#spreadsheets">Import and export</a>}
        {admin && <a href="#members">Members{waiting > 0 && ` (${waiting} waiting)`}</a>}
        <a href="#tiers">Tiers</a>
        {admin && <a href="#group">Group</a>}
        {admin && <a href="#email">Email features</a>}
      </nav>

      <section className={ui.panel} id="account">
        <h2>Your account</h2>
        <p className={styles.who}>
          <strong>{user.name}</strong> ({admin ? "admin" : "member"})<br />
          {user.email}
        </p>
        <details className={styles.more}><summary>Change password</summary><ChangePassword /></details>
      </section>

      {admin && (
        <>
          <SettingsSpreadsheets />

          <section className={ui.panel} id="members">
            <h2>Members</h2>
            <p className={ui.muted + " " + ui.small}>
              Approve only people you recognise: approved members can see every contact and amount.
            </p>
            {unconfirmed > 0 && (
              <p className={`${ui.message} ${ui.warn}`} role="status">
                {unconfirmed} {unconfirmed === 1 ? "account has" : "accounts have"} an email address that has not been confirmed.
                Check who they are before you approve them.
              </p>
            )}
            <ul className={ui.list}>
              {members.map((m) => (
                <li key={m.id}>
                  <div className={ui.row}>
                    <strong>{m.name}</strong>
                    <span className={ui.status}>{m.status === "approved" ? m.role : m.status}</span>
                    <VerifiedTag member={m} />
                  </div>
                  <span className={ui.small}>{m.email}</span>
                  {/* People waiting need an answer, so their buttons are not tucked away. */}
                  {m.id !== user.id && m.status === "pending" && <AccessButtons member={m} />}
                  <details className={styles.more}>
                    <summary>{m.id === user.id ? "Your other addresses" : "Manage"}</summary>
                    {m.id !== user.id && m.status !== "pending" && <AccessButtons member={m} />}
                    {m.aliases.map((a) => (
                      <div key={a} className={ui.row}>
                        <span>{a}</span>
                        <SettingsActionForm action={removeAliasAction} submit="Remove" tone="danger" className={ui.inline}>
                          <input type="hidden" name="email" value={a} />
                        </SettingsActionForm>
                      </div>
                    ))}
                    <SettingsActionForm action={addAliasAction} submit="Add address" tone="quiet" resetOnOk>
                      <input type="hidden" name="userId" value={m.id} />
                      <label>Another address they send from<input name="email" type="email" required /></label>
                    </SettingsActionForm>
                    {m.id !== user.id && (
                      <SettingsActionForm action={resetPasswordAction} submit="Create temporary password" tone="quiet"
                        confirmText={`Replace ${m.name}'s password and sign them out?`}>
                        <input type="hidden" name="userId" value={m.id} />
                        <input type="hidden" name="name" value={m.name} />
                      </SettingsActionForm>
                    )}
                  </details>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section className={ui.panel} id="tiers">
        <h2>Sponsorship tiers</h2>
        {tiers.length === 0 ? <p className={ui.muted}>No tiers yet.</p> : (
          <ul className={ui.list}>
            {tiers.map((t) => (
              <li key={t.id} className={ui.row}>
                <strong>{t.name}</strong>
                <span>from {formatMoney(t.min, settings.currency)}</span>
                {admin && (
                  <SettingsActionForm action={removeTierAction} submit="Remove" tone="danger" className={`${ui.inline} ${ui.push}`}
                    confirmText={`Remove the ${t.name} tier?`}>
                    <input type="hidden" name="id" value={t.id} />
                  </SettingsActionForm>
                )}
              </li>
            ))}
          </ul>
        )}
        {admin && (
          <details className={styles.more}>
            <summary>Add a tier</summary>
            <SettingsActionForm action={addTierAction} submit="Add tier" resetOnOk>
              <div className={ui.fields}>
                <label>Tier name<input name="name" required maxLength={80} /></label>
                <label>Minimum amount<input name="min" required inputMode="decimal" /></label>
              </div>
            </SettingsActionForm>
          </details>
        )}
      </section>

      {admin && (
        <>
          <section className={ui.panel} id="group">
            <h2>Group</h2>
            <SettingsActionForm key={JSON.stringify(settings)} action={saveSettingsAction} submit="Save changes">
              <div className={ui.fields}>
                <label>Group name<input name="groupName" required defaultValue={settings.group_name} maxLength={100} /></label>
                <label>Currency code<input name="currency" required defaultValue={settings.currency} maxLength={3} /></label>
                <label>Time zone<input name="timeZone" required defaultValue={settings.time_zone} /></label>
              </div>
            </SettingsActionForm>
          </section>

          <SettingsEmail />
        </>
      )}
    </div>
  );
}
