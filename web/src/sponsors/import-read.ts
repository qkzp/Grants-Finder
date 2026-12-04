/** Reads a chosen file or pasted cells into tables of text. Nothing is uploaded. */
import { cellText, decodeText } from "@core/sponsors/sheet-format";
import Papa from "papaparse";
import readXlsxFile from "read-excel-file/browser";

export interface Sheet {
  name: string;
  table: string[][];
}

const MAX_BYTES = 10 * 1024 * 1024;

/** Blank lines are kept, so that a row's position is still its row number in the spreadsheet. */
export function readText(text: string, name = "Pasted cells"): Sheet {
  // Work out the separator without the blank lines, which would confuse the guess.
  const { delimiter } = Papa.parse<string[]>(text, { skipEmptyLines: "greedy", preview: 50 }).meta;
  return { name, table: Papa.parse<string[]>(text, { delimiter }).data.map((row) => row.map(cellText)) };
}

export async function readFile(file: File): Promise<Sheet[]> {
  if (file.size > MAX_BYTES) throw new Error("That file is over 10 MB. Split it and import each part.");
  if (/\.xlsx$/i.test(file.name)) {
    const sheets = await readXlsxFile(file).catch(() => {
      throw new Error("Couldn't open that Excel file. If it has a password, remove it, save the file and try again.");
    });
    return sheets.map((s) => ({ name: s.sheet, table: s.data.map((row) => row.map(cellText)) }));
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) {
    throw new Error("Use a .xlsx, .csv or .tsv file. For .xls, .ods or Numbers files, save a copy as .xlsx or .csv first.");
  }
  return [readText(decodeText(await file.arrayBuffer()), file.name)];
}
