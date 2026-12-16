"use client";

import { useEffect } from "react";
import { useReactFlow } from "@xyflow/react";
import { useCanvasStore } from "@/lib/store/canvas-store";
import { focusedBubbleEditor } from "@/lib/bubble-clipboard";
import type { TextStyle } from "@/lib/text-marks";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Canvas keyboard shortcuts. */

export const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["mod", "K"], label: "Command palette" },
  { keys: ["mod", "⇧", "L"], label: "Open your library" },
  { keys: ["esc"], label: "Zoom out to the library" },
  { keys: ["mod", "Z"], label: "Undo" },
  { keys: ["mod", "⇧", "Z"], label: "Redo" },
  { keys: ["mod", "B"], label: "Bold" },
  { keys: ["mod", "I"], label: "Italic" },
  { keys: ["mod", "U"], label: "Underline" },
  { keys: ["mod", "C"], label: "Copy bubbles" },
  { keys: ["mod", "X"], label: "Cut bubbles" },
  { keys: ["mod", "V"], label: "Paste bubbles" },
  { keys: ["mod", "D"], label: "Duplicate bubbles" },
  { keys: ["2×click"], label: "Create a bubble (on the canvas)" },
  { keys: ["2×click"], label: "Open a bubble into its own map" },
  { keys: ["⌫"], label: "Delete selection" },
  { keys: ["mod", "A"], label: "Select all" },
  { keys: ["mod", "/"], label: "Toggle study panel" },
  { keys: ["mod", "J"], label: "Ask Scripture" },
  { keys: ["mod", "F"], label: "Fit map to view" },
  { keys: ["mod", "+"], label: "Zoom in" },
  { keys: ["mod", "−"], label: "Zoom out" },
  { keys: ["⇧", "drag"], label: "Box select" },
  { keys: ["⇧", "click"], label: "Multi-select" },
  { keys: ["?"], label: "Keyboard shortcuts" },
];

const TEXT_STYLE_KEYS: Record<string, TextStyle | undefined> = {
  b: "bold",
  i: "italic",
  u: "underline",
};

export function useCanvasShortcuts(handlers: {
  onPalette: () => void;
  onToggleRail: () => void;
  onAsk: () => void;
  onHelp: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onDuplicate: () => void;
  /** Bold / italic / underline on selected bubbles, with none being edited. */
  onTextStyle: (style: TextStyle) => void;
  /** Whether the canvas is on top — false while a dialog or the Library is. */
  canvasFree: () => boolean;
  /**
   * Whether Escape should zoom out to the Library. False while any overlay,
   * editor, or menu owns the key — Escape belongs to whatever is on top.
   */
  canLeaveCanvas: () => boolean;
}) {
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const selectAll = useCanvasStore((s) => s.selectAll);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inField =
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) ||
        target.isContentEditable;
      const mod = e.metaKey || e.ctrlKey;
      const ms = (d: number) => (reducedMotion ? 0 : d);

      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handlers.onPalette();
        return;
      }
      // Ask Scripture — works from within the panel's textarea too, so it lands
      // before the in-field guard.
      if (mod && e.key.toLowerCase() === "j") {
        e.preventDefault();
        handlers.onAsk();
        return;
      }
      // The Library — the zoom level above the canvas. Escape is the natural
      // "back out one level", but it only wins when nothing else is open.
      if (mod && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        useCanvasStore.getState().openLibrary();
        return;
      }
      // Duplicate works with a bubble's editor open too: the editor saves and
      // the whole bubble is copied. Shift/Alt combinations stay the browser's.
      const plainMod = mod && !e.shiftKey && !e.altKey;
      if (plainMod && e.key.toLowerCase() === "d") {
        const editor = focusedBubbleEditor(target);
        if ((inField && !editor) || !handlers.canvasFree()) return;
        e.preventDefault();
        editor?.blur();
        handlers.onDuplicate();
        return;
      }
      if (inField) return;

      const style = TEXT_STYLE_KEYS[e.key.toLowerCase()];
      if (plainMod && style && handlers.canvasFree()) {
        e.preventDefault();
        handlers.onTextStyle(style);
        return;
      }

      if (e.key === "Escape" && handlers.canLeaveCanvas()) {
        e.preventDefault();
        useCanvasStore.getState().openLibrary();
        return;
      }

      // Undo / redo (redo = mod+shift+Z or mod+Y). Checked before plain undo
      // so shift+Z doesn't fall through to it.
      if (mod && e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        handlers.onRedo();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handlers.onRedo();
        return;
      }
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handlers.onUndo();
        return;
      }

      if (mod && e.key.toLowerCase() === "a") {
        e.preventDefault();
        selectAll();
      } else if (mod && e.key === "/") {
        e.preventDefault();
        handlers.onToggleRail();
      } else if (mod && e.key.toLowerCase() === "f") {
        e.preventDefault();
        fitView({ duration: ms(500), padding: 0.25, maxZoom: 1 });
      } else if (mod && (e.key === "+" || e.key === "=")) {
        e.preventDefault();
        zoomIn({ duration: ms(200) });
      } else if (mod && e.key === "-") {
        e.preventDefault();
        zoomOut({ duration: ms(200) });
      } else if (!mod && e.key === "?") {
        handlers.onHelp();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handlers, fitView, zoomIn, zoomOut, selectAll, reducedMotion]);
}
