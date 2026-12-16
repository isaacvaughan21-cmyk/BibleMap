"use client";

import { useEffect, useRef } from "react";
import {
  correctAtBoundary,
  correctText,
  isWordBoundary,
} from "@/lib/autocorrect";
import {
  fromRuns,
  remapMarks,
  styledRuns,
  trimMarked,
  type StyledRun,
  type TextEdit,
  type TextMark,
  type TextStyle,
} from "@/lib/text-marks";

const FORMAT_KEYS: Record<string, TextStyle> = {
  b: "bold",
  i: "italic",
  u: "underline",
};

/** Build the editable DOM from text + marks — nodes only, never HTML strings. */
function fillEditor(
  root: HTMLElement,
  text: string,
  marks: TextMark[] | undefined,
  baseItalic: boolean,
) {
  root.replaceChildren(
    ...styledRuns(text, marks).map((r) => {
      let node: Node = document.createTextNode(r.text);
      const wrap = (tag: string) => {
        const el = document.createElement(tag);
        el.append(node);
        node = el;
        return el;
      };
      if (r.bold) wrap("b");
      if (r.underline) wrap("u");
      if (r.italic)
        wrap("span").style.fontStyle = baseItalic ? "normal" : "italic";
      return node;
    }),
  );
}

/**
 * Read the editor back as text + marks, plus the caret's offset in that text.
 * Styles come from what's actually rendered, so it doesn't matter which tags a
 * browser chose to express them with.
 */
function readEditor(root: HTMLElement): {
  text: string;
  marks: TextMark[];
  caret: number | null;
} {
  const sel = window.getSelection();
  const baseItalic = getComputedStyle(root).fontStyle === "italic";
  const runs: StyledRun[] = [];
  let length = 0;
  let caret: number | null = null;
  const push = (text: string, style: Omit<StyledRun, "text">) => {
    runs.push({ text, ...style });
    length += text.length;
  };
  const plain = { bold: false, italic: false, underline: false };

  const walk = (node: Node, underline: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (sel?.anchorNode === node) caret = length + sel.anchorOffset;
      const cs = getComputedStyle(node.parentElement ?? root);
      push((node.textContent ?? "").replace(/ /g, " "), {
        bold: Number(cs.fontWeight) >= 600,
        italic: (cs.fontStyle === "italic") !== baseItalic,
        underline,
      });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === "BR") {
      push("\n", plain);
      return;
    }
    if (node !== root && /^(DIV|P)$/.test(node.tagName) && length)
      push("\n", plain);
    const lined =
      underline ||
      getComputedStyle(node).textDecorationLine.includes("underline");
    node.childNodes.forEach((child, i) => {
      if (sel?.anchorNode === node && sel.anchorOffset === i) caret = length;
      walk(child, lined);
    });
    if (sel?.anchorNode === node && sel.anchorOffset === node.childNodes.length)
      caret = length;
  };
  walk(root, false);
  return { ...fromRuns(runs), caret };
}

/**
 * Inline autosize editor used inside bubbles. Blur or Escape saves;
 * Cmd/Ctrl+Enter saves and exits. `nodrag`/`nowheel` keep React Flow
 * gestures off while typing.
 *
 * It's a contenteditable rather than a textarea so Ctrl/Cmd+B, I and U show
 * their result as you type; every change goes through the browser's own editing
 * commands, which keeps native undo intact.
 *
 * When `autoCorrect` is on (the default) it fixes common typos and
 * capitalisation as each word is finished — phone-keyboard style — with a
 * one-step Backspace revert. Pass `autoCorrect={false}` for fields where the
 * raw text matters (e.g. a word being looked up).
 */
export default function NodeEditor({
  value,
  marks,
  placeholder,
  className,
  singleLine = false,
  autoCorrect = true,
  formatting = true,
  onCommit,
}: {
  value: string;
  marks?: TextMark[];
  placeholder: string;
  className: string;
  singleLine?: boolean;
  autoCorrect?: boolean;
  /** Whether bold / italic / underline apply here. */
  formatting?: boolean;
  onCommit: (value: string, marks: TextMark[]) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const committed = useRef(false);
  // True while we're editing the text ourselves, so our own input events don't
  // come back round as typing.
  const applying = useRef(false);
  // The most recent autocorrection, so a single Backspace can undo it — only
  // while the caret still sits at `end`, right where the fix left it.
  const lastFix = useRef<{ from: string; to: string; end: number } | null>(
    null,
  );

  const markEmpty = () => {
    const el = ref.current;
    if (el) el.toggleAttribute("data-empty", !el.textContent);
  };

  // The browser owns the text once it's in, so it's filled exactly once.
  const initial = useRef({ value, marks });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    fillEditor(
      el,
      initial.current.value,
      initial.current.marks,
      getComputedStyle(el).fontStyle === "italic",
    );
    el.toggleAttribute("data-empty", !el.textContent);
  }, []);

  // Freshly created nodes are visibility:hidden until React Flow measures
  // them, and hidden elements refuse focus — retry across frames until it
  // sticks.
  useEffect(() => {
    let raf = 0;
    let tries = 0;
    const tryFocus = () => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      if (document.activeElement !== el && tries++ < 30) {
        raf = requestAnimationFrame(tryFocus);
      } else {
        const sel = window.getSelection();
        sel?.selectAllChildren(el);
        sel?.collapseToEnd();
      }
    };
    tryFocus();
    return () => cancelAnimationFrame(raf);
  }, []);

  const commit = () => {
    const el = ref.current;
    if (committed.current || !el) return;
    committed.current = true;
    const read = readEditor(el);
    const trimmed = trimMarked(read.text, formatting ? read.marks : []);
    if (!autoCorrect) {
      onCommit(trimmed.text, trimmed.marks);
      return;
    }
    const edits: TextEdit[] = [];
    const text = correctText(trimmed.text, (edit) => edits.push(edit));
    onCommit(text, remapMarks(trimmed.marks, edits));
  };

  /**
   * Swap the word ending `back` characters before the caret, leaving the caret
   * where it was. Declines when the word is split across styles.
   */
  const replaceWord = (from: string, to: string, back: number): boolean => {
    const sel = window.getSelection();
    const node = sel?.anchorNode;
    if (!sel?.isCollapsed || node?.nodeType !== Node.TEXT_NODE) return false;
    const end = sel.anchorOffset - back;
    const start = end - from.length;
    if (start < 0 || node.textContent?.slice(start, end) !== from) return false;
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, end);
    sel.removeAllRanges();
    sel.addRange(range);
    applying.current = true;
    document.execCommand("insertText", false, to);
    applying.current = false;
    for (let i = 0; i < back; i++) sel.modify("move", "forward", "character");
    return true;
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    markEmpty();
    if (applying.current) return;
    lastFix.current = null;
    const native = e.nativeEvent as InputEvent;
    // A word is only fixed the instant its closing boundary is typed at the
    // caret — never on deletes or mid-word edits, which would fight the writer.
    if (!autoCorrect || native.isComposing || native.inputType !== "insertText")
      return;
    const { text, caret } = readEditor(e.currentTarget);
    if (caret == null || !isWordBoundary(text[caret - 1])) return;
    const fix = correctAtBoundary(text, caret);
    if (fix && replaceWord(fix.from, fix.to, 1))
      lastFix.current = { from: fix.from, to: fix.to, end: fix.caret };
  };

  return (
    <div
      ref={ref}
      role="textbox"
      contentEditable
      tabIndex={0}
      data-placeholder={placeholder}
      spellCheck
      autoCapitalize={autoCorrect ? "sentences" : "off"}
      onInput={handleInput}
      onBlur={commit}
      onPaste={(e) => {
        // Bubbles on the clipboard belong to the canvas, which handles them.
        if (e.defaultPrevented) return;
        e.preventDefault();
        // Plain text only — a web page's fonts and colours have no place here.
        const text = e.clipboardData
          .getData("text/plain")
          .replace(/\r\n?/g, "\n");
        document.execCommand(
          "insertText",
          false,
          singleLine ? text.replace(/\n/g, " ") : text,
        );
      }}
      onDrop={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        const mod = e.metaKey || e.ctrlKey;
        const key = e.key.toLowerCase();
        // Duplicate acts on the whole bubble, so the canvas takes it from here.
        if (mod && !e.shiftKey && !e.altKey && key === "d") return;
        e.stopPropagation();

        const style = FORMAT_KEYS[key];
        if (mod && !e.shiftKey && !e.altKey && style) {
          e.preventDefault();
          if (formatting) document.execCommand(style);
          return;
        }

        // Backspace immediately after an autocorrection puts the original word
        // back (keeping the space you typed) — the same escape hatch a phone
        // keyboard gives you.
        const fix = lastFix.current;
        lastFix.current = null;
        if (
          e.key === "Backspace" &&
          fix &&
          readEditor(e.currentTarget).caret === fix.end &&
          replaceWord(fix.to, fix.from, 1)
        ) {
          e.preventDefault();
          return;
        }
        if (
          e.key === "Escape" ||
          (e.key === "Enter" && mod) ||
          (e.key === "Enter" && singleLine)
        ) {
          e.preventDefault();
          commit();
        } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          document.execCommand("insertLineBreak");
        }
      }}
      aria-label="Edit bubble text"
      aria-multiline={!singleLine}
      className={`node-editor nodrag nowheel block cursor-text select-text whitespace-pre-wrap break-words bg-transparent focus:outline-none ${className}`}
    />
  );
}
