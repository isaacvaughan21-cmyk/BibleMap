import { styledRuns, type TextMark } from "@/lib/text-marks";

/** Bubble text with the reader's bold, italic and underline applied. */
export default function FormattedText({
  text,
  marks,
  baseItalic = false,
}: {
  text: string;
  marks?: TextMark[];
  /** The bubble is already italic, so emphasis stands upright instead. */
  baseItalic?: boolean;
}) {
  if (!marks?.length) return <>{text}</>;
  return (
    <>
      {styledRuns(text, marks).map((r, i) => (
        <span
          key={i}
          className={[
            r.bold && "font-bold",
            r.italic && (baseItalic ? "not-italic" : "italic"),
            r.underline && "underline underline-offset-2",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {r.text}
        </span>
      ))}
    </>
  );
}
