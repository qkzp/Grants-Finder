"use client";
// Choosing one company out of hundreds: type part of its name or website, then tap it.
// The company list is shared by every filing form on the page, so it is sent to the browser once.
import Link from "next/link";
import { createContext, useContext, useId, useMemo, useState } from "react";
import styles from "./email-picker.module.css";

export interface PickerCompany {
  id: string;
  name: string;
  domain: string | null;
}

const SHOWN = 8;

const simplify = (s: string) =>
  s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/['’.]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

type Indexed = PickerCompany & { key: string };
const Companies = createContext<Indexed[]>([]);

export function EmailCompanies({ companies, children }: { companies: PickerCompany[]; children: React.ReactNode }) {
  const indexed = useMemo(() => companies.map((c) => ({ ...c, key: simplify(c.name) })), [companies]);
  return <Companies.Provider value={indexed}>{children}</Companies.Provider>;
}

/** Names starting with what was typed come first, then words starting with it, then anything containing it. */
function search(companies: Indexed[], query: string) {
  const key = simplify(query);
  const raw = query.trim().toLowerCase();
  if (!raw) return [];
  const rank = (c: Indexed) => {
    if (key && c.key.startsWith(key)) return 0;
    if (key && ` ${c.key}`.includes(` ${key}`)) return 1;
    if ((key && c.key.includes(key)) || c.domain?.includes(raw)) return 2;
    return -1;
  };
  return companies
    .map((c) => ({ c, r: rank(c) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r)
    .map((x) => x.c);
}

/** Companies whose website matches an address on the email, or whose name is in the subject. Only a hint. */
function suggest(companies: Indexed[], addresses: string, subject: string) {
  const domains = [...addresses.toLowerCase().matchAll(/@([a-z0-9.-]+)/g)].map((m) => m[1]);
  const words = ` ${simplify(subject)} `;
  return companies
    .filter(
      (c) =>
        (c.domain && domains.some((d) => d === c.domain || d.endsWith(`.${c.domain}`))) ||
        (c.key.length >= 4 && words.includes(` ${c.key} `)),
    )
    .slice(0, 3);
}

/** Sends the chosen company as "orgId". Nothing is sent until one is chosen, and the server asks for it. */
export function CompanyPicker({ addresses, subject }: { addresses: string; subject: string }) {
  const companies = useContext(Companies);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<Indexed | null>(null);
  const [changed, setChanged] = useState(false);
  const inputId = useId();
  const suggestions = useMemo(() => suggest(companies, addresses, subject), [companies, addresses, subject]);
  const matches = useMemo(() => search(companies, query), [companies, query]);
  const typed = query.trim() !== "";
  const options = typed ? matches.slice(0, SHOWN) : suggestions;

  const choose = (c: Indexed) => {
    setChosen(c);
    setQuery("");
  };

  if (!companies.length) {
    return <p>There are no companies yet. <Link href="/sponsors/companies/new">Add one</Link> first.</p>;
  }

  if (chosen) {
    return (
      <div className={styles.chosen}>
        <input type="hidden" name="orgId" value={chosen.id} />
        <span>Company: <strong>{chosen.name}</strong></span>
        <button type="button" className="quiet" autoFocus onClick={() => { setChosen(null); setChanged(true); }}>
          Change
        </button>
      </div>
    );
  }

  return (
    <div className={styles.picker}>
      <label htmlFor={inputId}>Which company is this about?</label>
      <input
        id={inputId}
        type="search"
        value={query}
        autoFocus={changed}
        autoComplete="off"
        placeholder="Type a name or website"
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault(); // Enter picks a company, it does not file the email
          if (typed && matches.length === 1) choose(matches[0]);
        }}
      />
      {!typed && options.length > 0 && <span className="small muted">Suggested. Check before you choose.</span>}
      {options.length > 0 && (
        <ul className={styles.options}>
          {options.map((c) => (
            <li key={c.id}>
              <button type="button" className={styles.option} onClick={() => choose(c)}>
                <span>{c.name}</span>
                {c.domain && <span className="small muted">{c.domain}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="small muted" role="status">
        {typed && matches.length === 0 && <>No company matches. <Link href="/sponsors/companies/new">Add a company</Link>, then come back.</>}
        {typed && matches.length > SHOWN && `${matches.length - SHOWN} more match. Keep typing to narrow it down.`}
      </p>
    </div>
  );
}
