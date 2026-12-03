"use client";
// Choose a file, match its columns, check duplicates, import. The file is read in the browser.
import Link from "next/link";
import Papa from "papaparse";
import { useId, useState } from "react";
import readXlsxFile from "read-excel-file/browser";
import { commitImportAction, previewImportAction } from "@/app/sponsors/import/actions";
import { CELL_MAX, FIELDS, findHeaderRow, guessMapping, guessStatus, MAX_ROWS, NOTES_MAX, type FieldKey, type ImportRow } from "@/lib/sponsors/import-parse";
import { STATUS_LABEL, STATUSES, type Status } from "@/lib/sponsors/labels";
import type { ImportPreview } from "@/lib/sponsors/importer";
import { cellText, decodeText } from "@/lib/sponsors/sheet-format";
import ui from "./settings-ui.module.css";

type Sheet = { name: string; table: string[][] };
type Mapping = Partial<Record<FieldKey, number>>;
type Counts = { created: number; merged: number; skipped: number; outreach: number; awards: number; notesLeftOut?: number };

const filled = (line: string[]) => line.some((value) => value.trim());
const short = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);

/** Blank lines are kept, so that a row's position is still its row number in the spreadsheet. */
async function readFile(file: File): Promise<Sheet[]> {
  if (/\.xlsx$/i.test(file.name)) {
    const sheets = await readXlsxFile(file).catch(() => {
      throw new Error("Couldn't open that Excel file. If it has a password, remove it, save the file and try again.");
    });
    return sheets.map((s) => ({ name: s.sheet, table: s.data.map((row) => row.map(cellText)) }));
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error("Use a .csv or .xlsx file. In Excel, use Save As to convert an .xls file.");
  const text = decodeText(await file.arrayBuffer());
  // Work out the separator without the blank lines, which would confuse the guess.
  const { delimiter } = Papa.parse<string[]>(text, { skipEmptyLines: "greedy", preview: 50 }).meta;
  return [{ name: file.name, table: Papa.parse<string[]>(text, { delimiter }).data.map((row) => row.map(cellText)) }];
}

/** The rows under the column titles, each with its row number in the spreadsheet. Blank rows are left out. */
const rowsUnder = (table: string[][], headerRow: number) =>
  table.map((line, i) => ({ line, number: i + 1 })).slice(headerRow + 1).filter((r) => filled(r.line));

const headerRowOf = (table: string[][]) => Math.max(0, findHeaderRow(table));

const mappingFor = (table: string[][], headerRow: number): Mapping =>
  guessMapping(table[headerRow] ?? [], rowsUnder(table, headerRow).map((r) => r.line));

/** Start on the first sheet that looks like a company list, otherwise the first one with something in it. */
function bestSheet(sheets: Sheet[]) {
  const hasRows = (s: Sheet) => rowsUnder(s.table, headerRowOf(s.table)).length > 0;
  const looksRight = sheets.findIndex((s) => hasRows(s) && mappingFor(s.table, headerRowOf(s.table)).name !== undefined);
  return looksRight >= 0 ? looksRight : Math.max(0, sheets.findIndex(hasRows));
}

export function ImportWizard() {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [headerRow, setHeaderRow] = useState(0);
  const [mapping, setMapping] = useState<Mapping>({});
  const [statusMap, setStatusMap] = useState<Record<string, Status>>({});
  const [preview, setPreview] = useState<ImportPreview>();
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [counts, setCounts] = useState<Counts>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useId();

  const table = sheets[sheetIndex]?.table ?? [];
  const headers = table[headerRow] ?? [];
  const data = rowsUnder(table, headerRow);
  const rows: ImportRow[] = data.map(({ line }) =>
    Object.fromEntries(Object.entries(mapping).map(([key, index]) => [key, (line[index as number] ?? "").slice(0, CELL_MAX)])),
  );
  const lines = data.map((r) => r.number);
  const statusValues =
    mapping.status === undefined ? [] : [...new Set(rows.map((r) => (r.status ?? "").trim()).filter(Boolean))].slice(0, 40);

  // Rows that could hold the column titles: the first 30 with something in them.
  const titleChoices = table.map((line, i) => ({ line, i })).filter((r) => filled(r.line)).slice(0, 30);
  if (table[headerRow] && !titleChoices.some((r) => r.i === headerRow)) titleChoices.push({ line: headers, i: headerRow });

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
    return [...found];
  };

  const reset = () => {
    setPreview(undefined);
    setDecisions({});
    setCounts(undefined);
    setError("");
  };

  const openRows = (next: string[][], row: number) => {
    reset();
    setHeaderRow(row);
    setMapping(mappingFor(next, row));
    setStatusMap({});
  };

  const openSheet = (all: Sheet[], index: number) => {
    setSheetIndex(index);
    openRows(all[index].table, headerRowOf(all[index].table));
  };

  async function choose(file?: File) {
    reset();
    setSheets([]);
    if (!file) return;
    setBusy(true);
    try {
      const all = await readFile(file);
      if (!all.some((s) => s.table.some(filled))) throw new Error("That file is empty.");
      setSheets(all);
      openSheet(all, bestSheet(all));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that file.");
    } finally {
      setBusy(false);
    }
  }

  async function call<T extends { error?: string }>(work: () => Promise<T>): Promise<T | undefined> {
    setBusy(true);
    setError("");
    try {
      const result = await work();
      if (result.error) setError(result.error);
      else return result;
    } catch {
      setError("That didn't work. The file may be too large; split it and try again.");
    } finally {
      setBusy(false);
    }
  }

  const check = async () => {
    reset();
    const result = await call(() => previewImportAction(rows, statusMap, lines));
    if (result?.preview) setPreview(result.preview);
  };

  const run = async () => {
    const result = await call(() => commitImportAction(rows, statusMap, decisions, lines));
    if (result?.counts) {
      setCounts(result.counts);
      setPreview(undefined);
    }
  };

  const undecided = preview?.groups.filter((g) => g.suggested === null && !decisions[g.key]).length ?? 0;
  const flagged = preview?.groups.filter((g) => g.existing.length) ?? [];

  return (
    <div className={ui.stack}>
      <label>Spreadsheet file<input type="file" accept=".csv,.tsv,.xlsx" disabled={busy} onChange={(e) => choose(e.target.files?.[0])} /></label>
      <p className={`${ui.muted} ${ui.small}`}>Excel (.xlsx) or CSV. Dates in CSV files are read as month/day/year or year-month-day.</p>

      {sheets.length > 1 && (
        <label>
          Which sheet? This file has {sheets.length}. One sheet is imported at a time.
          <select value={sheetIndex} disabled={busy} onChange={(e) => openSheet(sheets, Number(e.target.value))}>
            {sheets.map((s, i) => <option key={i} value={i}>{s.name}</option>)}
          </select>
        </label>
      )}

      {sheets.length > 0 && !table.some(filled) && <p className={`${ui.message} ${ui.warn}`}>This sheet is empty. Choose another one.</p>}

      {table.some(filled) && !counts && (
        <section className={ui.panel}>
          <h2>Match your columns</h2>
          <label>
            Which row has the column titles?
            <select value={headerRow} disabled={busy} onChange={(e) => openRows(table, Number(e.target.value))}>
              {titleChoices.map(({ line, i }) => (
                <option key={i} value={i}>Row {i + 1}: {short(line.filter((v) => v.trim()).join(", "), 60)}</option>
              ))}
            </select>
          </label>
          <p className={`${ui.muted} ${ui.small}`}>Check the examples under each choice. They come from your file.</p>
          <div className={`${ui.fields} ${ui.match}`}>
            {FIELDS.map((f) => {
              const column = mapping[f.key];
              const examples = column === undefined ? [] : samples(column);
              return (
                <div key={f.key} className={ui.field}>
                  <label>
                    {f.label}{"required" in f ? " (required)" : ""}
                    <select
                      value={column ?? ""}
                      disabled={busy}
                      aria-describedby={column === undefined ? undefined : `${id}-${f.key}`}
                      onChange={(e) => {
                        const next = { ...mapping };
                        if (e.target.value === "") delete next[f.key];
                        else next[f.key] = Number(e.target.value);
                        setMapping(next);
                        reset();
                      }}
                    >
                      <option value="">Not in my file</option>
                      {headers.map((h, i) => <option key={i} value={i}>{h.trim() || `Column ${i + 1}`}</option>)}
                    </select>
                  </label>
                  {column !== undefined && (
                    <p className={`${ui.samples} ${ui.muted} ${ui.small}`} id={`${id}-${f.key}`}>
                      {examples.length ? `Examples: ${examples.join(" · ")}` : "This column is empty."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {statusValues.length > 0 && (
            <>
              <h3>What do your status words mean?</h3>
              <div className={ui.fields}>
                {statusValues.map((value) => (
                  <label key={value}>
                    “{value}”
                    <select
                      value={(Object.hasOwn(statusMap, value) ? statusMap[value] : guessStatus(value)) ?? ""}
                      disabled={busy}
                      onChange={(e) => {
                        const next = { ...statusMap };
                        if (e.target.value) next[value] = e.target.value as Status;
                        else delete next[value];
                        setStatusMap(next);
                        reset();
                      }}
                    >
                      <option value="">Keep as a note</option>
                      {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </>
          )}
          {sizeProblem && <p className={`${ui.message} ${ui.warn}`} role="status">{sizeProblem}</p>}
          {mapping.name === undefined && <p className={`${ui.muted} ${ui.small}`}>Choose the column with the company name to continue.</p>}
          <button type="button" className={ui.button} onClick={check} disabled={busy || mapping.name === undefined || sizeProblem !== ""}>
            {busy ? "Working…" : `Check ${rows.length} ${rows.length === 1 ? "row" : "rows"}`}
          </button>
        </section>
      )}

      {error && <p className={`${ui.message} ${ui.error}`} role="alert">{error}</p>}

      {preview && (
        <section className={ui.panel}>
          <h2>Before you import</h2>
          <p>
            {preview.rows} rows describe {preview.groups.length} companies. {preview.groups.length - flagged.length} are new.{" "}
            {flagged.length} look like companies already on the list.
          </p>
          {preview.problems.length > 0 && (
            <details className={ui.more}>
              <summary>{preview.problems.length} notes about specific rows</summary>
              <ul>{preview.problems.slice(0, 200).map((p, i) => <li key={i}>Row {p.line}: {p.message}</li>)}</ul>
            </details>
          )}
          {flagged.length > 0 && (
            <ul className={ui.list}>
              {flagged.map((g) => (
                <li key={g.key}>
                  <div className={ui.row}><strong>{g.name}</strong><span className={`${ui.muted} ${ui.small}`}>row {g.lines.slice(0, 8).join(", ")}</span></div>
                  <label>
                    {g.existing.some((e) => e.level === "match") ? "Already on the list" : "Looks similar to one on the list"}
                    <select
                      value={decisions[g.key] ?? g.suggested ?? ""}
                      onChange={(e) => setDecisions({ ...decisions, [g.key]: e.target.value })}
                    >
                      <option value="" disabled>Choose…</option>
                      {g.existing.map((e) => (
                        <option key={e.id} value={e.id}>Add to {e.name}{e.who ? ` (${e.who})` : ""}</option>
                      ))}
                      <option value="new">It’s a different company: add as new</option>
                      <option value="skip">Skip these rows</option>
                    </select>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {undecided > 0 && <p className={`${ui.message} ${ui.warn}`}>Still to choose: {undecided}.</p>}
          <button type="button" className={ui.button} onClick={run} disabled={busy || undecided > 0}>
            {busy ? "Importing…" : "Import"}
          </button>
        </section>
      )}

      {counts && (
        <p className={`${ui.message} ${ui.ok}`} role="status">
          Imported. {counts.created} companies added, {counts.merged} updated, {counts.skipped} skipped, {counts.outreach} contact
          entries and {counts.awards} money records.{" "}
          {counts.notesLeftOut ? `${counts.notesLeftOut} notes did not fit (a company holds ${NOTES_MAX} characters); check your file. ` : ""}
          <Link href="/sponsors/companies">See companies</Link>
        </p>
      )}
    </div>
  );
}
