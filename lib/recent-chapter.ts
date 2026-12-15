import { BOOKS, type BibleBook } from "./bible-books";

/**
 * The last chapter a verse was picked from, remembered on this device so the
 * verse picker can offer it as a one-click shortcut. Study tends to stay in one
 * passage, so the next verse is usually a neighbour of the last.
 */
const KEY = "hodos.recentChapter";

export type RecentChapter = { book: BibleBook; chapter: number };

export function readRecentChapter(): RecentChapter | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    const book = BOOKS.find((b) => b.code === raw?.code);
    const chapter = raw?.chapter;
    if (!book || !Number.isInteger(chapter)) return null;
    if (chapter < 1 || chapter > book.chapters) return null;
    return { book, chapter };
  } catch {
    return null; // storage blocked or malformed — just no shortcut
  }
}

export function rememberChapter(book: BibleBook, chapter: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ code: book.code, chapter }));
  } catch {
    // storage blocked — the shortcut is a convenience, never a blocker
  }
}
