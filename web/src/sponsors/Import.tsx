/** Choose a file or paste cells, match the columns, check, import. */
import { FIELDS, findHeaderRow, guessMapping, guessStatus, MAX_ROWS, type FieldKey, type ImportRow } from "@core/sponsors/import-parse";
import { SHEET_COLUMNS } from "@core/sponsors/sheet-format";
import { useState } from "react";
import { ErrorNote, useAction } from "../ui/action";
import type { Me } from "./data";
import { downloadCsv } from "./export";
import { planImport } from "./import-plan";
import { readFile, readText, type Sheet } from "./import-read";
import { loadExisting, saveImport, type Counts } from "./import-save";
import { STATUSES, STATUS_LABEL, type CompanyInput } from "./schemas";

type Mapping = Partial<Record<FieldKey, number>>;
type Plan = ReturnType<typeof planImport>;

const filled = (line: string[]) => line.some((value) => value.trim());
const short = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The rows under the column titles, each with its row number in the spreadsheet. */
const rowsUnder = (table: string[][], headerRow: number) =>
  table.map((line, i) => ({ line, number: i + 1 })).slice(headerRow + 1).filter((r) => filled(r.line));

const headerRowOf = (table: string[][]) => Math.max(0, findHeaderRow(table));
const mappingFor = (table: string[][], headerRow: number): Mapping =>
  guessMapping(table[headerRow] ?? [], rowsUnder(table, headerRow).map((r) => r.line));

/** Start on the first sheet that looks like a company list, otherwise the first one with rows. */
function bestSheet(sheets: Sheet[]) {
  const hasRows = (s: Sheet) => rowsUnder(s.table, headerRowOf(s.table)).length > 0;
  const looksRight = sheets.findIndex((s) => hasRows(s) && mappingFor(s.table, headerRowOf(s.table)).name !== undefined);
  return looksRight >= 0 ? looksRight : Math.max(0, sheets.findIndex(hasRows));
}

/** `load` and `save` are swapped out when the screen is tried without a database. */
export default function Import({ me, load = loadExisting, save = saveImport }: {
  me: Me;
  load?: typeof loadExisting;
  save?: typeof saveImport;
}) {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [headerRow, setHeaderRow] = useState(0);
  const [mapping, setMapping] = useState<Mapping>({});
  const [statusMap, setStatusMap] = useState<Record<string, CompanyInput["status"]>>({});
  const [pasted, setPasted] = useState("");
  const [plan, setPlan] = useState<Plan>();
  const [done, setDone] = useState(0);
  const [counts, setCounts] = useState<Counts>();
  const action = useAction();

  const table = sheets[sheetIndex]?.table ?? [];
  const headers = table[headerRow] ?? [];
  const data = rowsUnder(table, headerRow);
  const rows: ImportRow[] = data.map(({ line }) =>
    Object.fromEntries(Object.entries(mapping).map(([key, index]) => [key, line[index] ?? ""])),
  );
  const statusValues =
    mapping.status === undefined ? [] : [...new Set(rows.map((r) => (r.status ?? "").trim()).filter(Boolean))].slice(0, 40);
  const used = new Set(Object.values(mapping));
  const unused = headers.flatMap((h, i) => (!used.has(i) && data.some((r) => r.line[i]?.trim()) ? [h.trim() || `Column ${i + 1}`] : []));

  const titleChoices = table.map((line, i) => ({ line, i })).filter((r) => filled(r.line)).slice(0, 30);

  const sizeProblem = !data.length
    ? "There are no rows under the column titles."
    : data.length > MAX_ROWS
      ? `There are more than ${MAX_ROWS} rows. Split the file and import each part.`
      : "";

  const samples = (column: number) => {
    const found = new Set<string>();
    for (const { line } of data) {
      const value = (line[column] ?? "").trim();
      if (value) found.add(short(value, 40));
      if (found.size === 3) break;
    }
    return [...found].join(" · ");
  };

  const reset = () => {
    setPlan(undefined);
    setCounts(undefined);
    setDone(0);
  };
  const openRows = (next: string[][], row: number) => {
    reset();
    setHeaderRow(row);
    setMapping(mappingFor(next, row));
    setStatusMap({});
  };
  const openSheets = (all: Sheet[], index: number) => {
    setSheets(all);
    setSheetIndex(index);
    openRows(all[index].table, headerRowOf(all[index].table));
  };

  const open = (read: () => Sheet[] | Promise<Sheet[]>) => {
    reset();
    setSheets([]);
    void action.run(async () => {
      const all = await read();
      if (!all.some((s) => s.table.some(filled))) throw new Error("There is nothing in it.");
      openSheets(all, bestSheet(all));
    });
  };

  const check = () => {
    reset();
    void action.run(async () => setPlan(planImport(rows, data.map((r) => r.number), statusMap, await load(me))));
  };

  const run = () =>
    action.run(async () => {
      // Plan again from what is there now, in case someone changed the list while this was open.
      const fresh = planImport(rows, data.map((r) => r.number), statusMap, await load(me));
      setCounts(await save(me, fresh.companies, setDone));
      setPlan(undefined);
    });

  const added = plan?.companies.filter((c) => !c.existingId) ?? [];
  const onList = plan?.companies.filter((c) => c.existingId) ?? [];
  const money = plan?.companies.reduce((n, c) => n + c.awards.length, 0) ?? 0;

  return (
    <>
      <h2>Import a spreadsheet</h2>
      <p className="muted">
        Excel (.xlsx), CSV or TSV, or cells copied from Google Sheets. Importing adds what is missing and fills blanks.
        It never overwrites what is already there. Dates are read as month/day/year or year-month-day.
      </p>
      <div className="fields">
        <label>Choose a file
          <input type="file" accept=".xlsx,.csv,.tsv,.txt" disabled={action.busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) open(() => readFile(file));
            }} />
        </label>
        <label className="wide">Or paste cells, including the row of column titles
          <textarea rows={4} value={pasted} onChange={(e) => setPasted(e.target.value)} />
        </label>
      </div>
      <div className="row">
        <button disabled={action.busy || !pasted.trim()} onClick={() => open(() => [readText(pasted)])}>Read pasted cells</button>
        <button onClick={() => downloadCsv("sponsor-template.csv", SHEET_COLUMNS.map((c) => c.label), [])}>Download a blank template</button>
      </div>

      {sheets.length > 1 && (
        <label>Which sheet? One is imported at a time.
          <select value={sheetIndex} disabled={action.busy} onChange={(e) => openSheets(sheets, Number(e.target.value))}>
            {sheets.map((s, i) => <option key={i} value={i}>{s.name}</option>)}
          </select>
        </label>
      )}
      {sheets.length > 0 && !table.some(filled) && <p>This sheet is empty. Choose another one.</p>}

      {table.some(filled) && !counts && (
        <>
          <h3>Match your columns</h3>
          <label>Which row has the column titles?
            <select value={headerRow} disabled={action.busy} onChange={(e) => openRows(table, Number(e.target.value))}>
              {titleChoices.map(({ line, i }) => (
                <option key={i} value={i}>Row {i + 1}: {short(line.filter((v) => v.trim()).join(", "), 60)}</option>
              ))}
            </select>
          </label>
          <div className="fields">
            {FIELDS.map((f) => {
              const column = mapping[f.key];
              return (
                <label key={f.key}>
                  {f.label}{"required" in f ? " (required)" : ""}
                  <select value={column ?? ""} disabled={action.busy}
                    onChange={(e) => {
                      const next = { ...mapping };
                      if (e.target.value === "") delete next[f.key];
                      else next[f.key] = Number(e.target.value);
                      setMapping(next);
                      reset();
                    }}>
                    <option value="">Not in my file</option>
                    {headers.map((h, i) => <option key={i} value={i}>{h.trim() || `Column ${i + 1}`}</option>)}
                  </select>
                  {column !== undefined && <small className="muted">{samples(column) || "This column is empty."}</small>}
                </label>
              );
            })}
          </div>
          {unused.length > 0 && <p><strong>Not being imported:</strong> {unused.join(", ")}</p>}
          {statusValues.length > 0 && (
            <>
              <h3>What do your status words mean?</h3>
              <div className="fields">
                {statusValues.map((value) => (
                  <label key={value}>
                    “{value}”
                    <select value={(Object.hasOwn(statusMap, value) ? statusMap[value] : guessStatus(value)) ?? ""}
                      disabled={action.busy}
                      onChange={(e) => {
                        const next = { ...statusMap };
                        if (e.target.value) next[value] = e.target.value as CompanyInput["status"];
                        else delete next[value];
                        setStatusMap(next);
                        reset();
                      }}>
                      <option value="">Keep as a note</option>
                      {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </>
          )}
          {sizeProblem && <p role="status">{sizeProblem}</p>}
          {mapping.name === undefined && <p>Choose the column with the company name to continue.</p>}
          <button className="primary" onClick={check} disabled={action.busy || mapping.name === undefined || sizeProblem !== ""}>
            Check {plural(rows.length, "row")}
          </button>
        </>
      )}

      <ErrorNote message={action.error} />

      {plan && (
        <>
          <h3>Before you import</h3>
          <p>
            {plural(added.length, "new company", "new companies")}, {onList.length} already on the list,{" "}
            {plural(money, "money record")} to add.
          </p>
          {added.length > 0 && <details><summary>New</summary><p>{added.map((c) => c.name).join(", ")}</p></details>}
          {onList.length > 0 && <details><summary>Already on the list</summary><p>{onList.map((c) => c.name).join(", ")}</p></details>}
          {plan.problems.length > 0 && (
            <details open>
              <summary>{plural(plan.problems.length, "note")} about specific rows</summary>
              <ul>{plan.problems.slice(0, 200).map((p, i) => <li key={i}>Row {p.line}: {p.message}</li>)}</ul>
            </details>
          )}
          <button className="primary" onClick={run} disabled={action.busy || !plan.companies.length}>
            {action.busy ? `Importing ${done} of ${plan.companies.length}…` : "Import"}
          </button>
        </>
      )}

      {counts && (
        <p role="status">
          <strong>Imported.</strong> {plural(counts.added, "company", "companies")} added, {counts.updated} updated,{" "}
          {counts.unchanged} unchanged, {plural(counts.history, "history entry", "history entries")} and{" "}
          {plural(counts.money, "money record")}. <a href={`#/teams/${me.teamId}/companies`}>See companies</a>
        </p>
      )}
    </>
  );
}
