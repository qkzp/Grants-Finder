// Free text typed or imported by people, shown with its web addresses clickable.
// Everything stays React text: no HTML is ever built from the notes, and only http/https become links.
import styles from "./company-notes.module.css";

const URL_PATTERN = /\bhttps?:\/\/[^\s<>"'`]+/gi;
const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
const PREVIEW_CHARS = 400;
const PREVIEW_LINES = 6;

/** Leaves sentence punctuation and unmatched closing brackets out of the link. */
function trimUrl(url: string): string {
  const extra: Record<string, number> = {};
  for (const [close, open] of Object.entries(PAIRS)) extra[close] = url.split(close).length - url.split(open).length;
  let end = url.length;
  while (end > 0) {
    const last = url[end - 1];
    if (".,;:!?*".includes(last)) end--;
    else if (extra[last] > 0) {
      extra[last]--;
      end--;
    } else break;
  }
  return url.slice(0, end);
}

function isWebAddress(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

function linkify(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let done = 0;
  for (const match of text.matchAll(URL_PATTERN)) {
    const url = trimUrl(match[0]);
    if (!isWebAddress(url)) continue;
    parts.push(text.slice(done, match.index));
    parts.push(<a key={match.index} href={url} target="_blank" rel="noopener noreferrer">{url}</a>);
    done = match.index + url.length;
  }
  parts.push(text.slice(done));
  return parts;
}

/** The first few lines, cut only between words so that a web address is never shortened. */
function previewOf(text: string): string {
  const lines = text.split("\n").slice(0, PREVIEW_LINES).join("\n");
  if (lines.length <= PREVIEW_CHARS) return lines.trimEnd();
  let end = PREVIEW_CHARS;
  while (end > 0 && !/\s/.test(lines[end])) end--;
  return lines.slice(0, end).trimEnd();
}

export function CompanyNotes({ text }: { text: string }) {
  const long = text.length > PREVIEW_CHARS || text.split("\n").length > PREVIEW_LINES;
  if (!long) return <p className={styles.text}>{linkify(text)}</p>;
  const preview = previewOf(text);
  return (
    <div className={styles.long}>
      {preview && <p className={`${styles.text} ${styles.preview}`}>{linkify(preview)}…</p>}
      <details key={text}>
        <summary>
          <span className={styles.more}>Show all notes</span>
          <span className={styles.less}>Show less</span>
        </summary>
        <p className={styles.text}>{linkify(text)}</p>
      </details>
    </div>
  );
}
