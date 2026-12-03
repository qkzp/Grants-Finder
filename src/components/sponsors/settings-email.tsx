// Which email features are switched on. A server component, for admins only: it reads environment
// variables and may output nothing from them except yes/no and the shared address.
import { accountMail } from "@/lib/auth-mail";
import ui from "./settings-ui.module.css";
import styles from "./settings-page.module.css";

const isSet = (name: string) => Boolean(process.env[name]?.trim());

function State({ label, on, offText = "Off" }: { label: string; on: boolean; offText?: string }) {
  return (
    <div className={styles.state}>
      <h3>{label}</h3>
      <span className={`${ui.status} ${on ? ui.sponsored : ui.planned}`}>{on ? "On" : offText}</span>
    </div>
  );
}

export function SettingsEmail() {
  // accountMail() holds the API key: only whether it returned anything is used.
  const accountEmails = accountMail() !== null;
  const accountStarted = isSet("ACCOUNT_EMAIL_FROM");
  const address = process.env.INBOUND_ADDRESS?.trim();
  const inbound = Boolean(address) && isSet("RESEND_API_KEY") && isSet("RESEND_WEBHOOK_SECRET");

  return (
    <section className={ui.panel} id="email">
      <h2>Email features</h2>

      <State label="Account emails" on={accountEmails} offText={accountStarted ? "Not finished" : "Off"} />
      <p className={ui.small}>
        {accountEmails
          ? "The app can email people to confirm their address and to reset a forgotten password."
          : "The app does not send confirmation or password reset emails. For a forgotten password, create a temporary one under Members."}
      </p>

      <State label="Shared email address" on={inbound} offText={address ? "Not finished" : "Off"} />
      {address && <p><code>{address}</code></p>}
      <p className={ui.small}>
        {inbound
          ? "Members can BCC this address to log their emails."
          : address
            ? "The address is entered, but setup is incomplete, so emails sent to it are not logged."
            : "Emails can still be pasted or uploaded on the Emails page."}
      </p>

      <p className={`${ui.muted} ${ui.small}`}>
        These show whether the settings are filled in, not whether delivery has been tested. Whoever set up the website
        can change them, using the setup guide.
      </p>
    </section>
  );
}
