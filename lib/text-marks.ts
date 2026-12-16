/**
 * Inline formatting for bubble text — bold, italic, underline.
 *
 * Formatting lives BESIDE the text as character ranges, never inside it. The
 * plain `content` string stays exactly what the reader typed, so search, notes,
 * captions and older clients in a shared study keep working untouched.
 *
 * `italic` means "set against the bubble's own slant": a note is already
 * italic, so emphasis inside one stands upright, the way a printed book does it.
 */

export type TextStyle = "bold" | "italic" | "underline";

export type TextMark = {
  start: number;
  end: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
};

export type StyledRun = {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
};

const STYLES: TextStyle[] = ["bold", "italic", "underline"];

/** Split text into runs of uniform style. Out-of-range marks are ignored. */
export function styledRuns(
  text: string,
  marks: TextMark[] | undefined,
): StyledRun[] {
  const cuts = new Set([0, text.length]);
  for (const m of marks ?? [])
    for (const at of [m.start, m.end])
      if (at > 0 && at < text.length) cuts.add(at);
  const points = [...cuts].sort((a, b) => a - b);
  const runs: StyledRun[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [from, to] = [points[i], points[i + 1]];
    const over = (marks ?? []).filter((m) => m.start <= from && m.end >= to);
    runs.push({
      text: text.slice(from, to),
      bold: over.some((m) => m.bold),
      italic: over.some((m) => m.italic),
      underline: over.some((m) => m.underline),
    });
  }
  return runs;
}

/** The inverse: plain text plus the smallest set of ranges that styles it. */
export function fromRuns(runs: StyledRun[]): {
  text: string;
  marks: TextMark[];
} {
  let text = "";
  const marks: TextMark[] = [];
  for (const run of runs) {
    if (!run.text) continue;
    const start = text.length;
    text += run.text;
    if (!STYLES.some((s) => run[s])) continue;
    const last = marks[marks.length - 1];
    if (last?.end === start && STYLES.every((s) => !!last[s] === run[s])) {
      last.end = text.length;
      continue;
    }
    const mark: TextMark = { start, end: text.length };
    for (const s of STYLES) if (run[s]) mark[s] = true;
    marks.push(mark);
  }
  return { text, marks };
}

/** One replacement in the original string: `from` chars at `at` became `to`. */
export type TextEdit = { at: number; from: number; to: number };

/** Carry marks across a set of replacements (in ascending order). */
export function remapMarks(marks: TextMark[], edits: TextEdit[]): TextMark[] {
  const move = (p: number) => {
    let shift = 0;
    for (const e of edits) {
      if (p >= e.at + e.from) shift += e.to - e.from;
      else if (p > e.at) return e.at + shift + Math.min(p - e.at, e.to);
      else break;
    }
    return p + shift;
  };
  return marks
    .map((m) => ({ ...m, start: move(m.start), end: move(m.end) }))
    .filter((m) => m.end > m.start);
}

/** Trim surrounding whitespace, keeping the marks on their words. */
export function trimMarked(
  text: string,
  marks: TextMark[],
): { text: string; marks: TextMark[] } {
  const trimmed = text.trim();
  const lead = text.length - text.trimStart().length;
  return {
    text: trimmed,
    marks: marks
      .map((m) => ({
        ...m,
        start: Math.max(0, m.start - lead),
        end: Math.min(trimmed.length, m.end - lead),
      }))
      .filter((m) => m.end > m.start),
  };
}

/** Is every character of the text set in this style? */
export function isFullyStyled(
  text: string,
  marks: TextMark[] | undefined,
  style: TextStyle,
): boolean {
  return !!text && styledRuns(text, marks).every((r) => r[style]);
}

/** Set or clear one style across the whole text. */
export function styleAll(
  text: string,
  marks: TextMark[] | undefined,
  style: TextStyle,
  on: boolean,
): TextMark[] {
  return fromRuns(styledRuns(text, marks).map((r) => ({ ...r, [style]: on })))
    .marks;
}
