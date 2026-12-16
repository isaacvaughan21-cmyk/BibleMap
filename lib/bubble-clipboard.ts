"use client";

import { useEffect, useRef } from "react";
import { useReactFlow } from "@xyflow/react";
import { z } from "zod";
import { useCanvasStore } from "@/lib/store/canvas-store";
import { markSchema } from "@/lib/map-io";
import type { HodosEdge, HodosNode } from "@/lib/types";

/**
 * Cut, copy and paste for bubbles.
 *
 * Built on the browser's own clipboard events rather than key presses, so the
 * Edit menu works too and no permission prompt is needed. A copy carries two
 * things: the bubbles themselves, for pasting back into any Hodos canvas or
 * tab, and their words as plain text, for pasting anywhere else.
 */

const BUBBLES_TYPE = "application/x-hodos-bubbles";
/** How far a repeat paste steps away from the last, in canvas units. */
const STEP = 32;

// What's on the clipboard can come from anywhere, so it's checked like a file.
const base = {
  id: z.string().min(1),
  position: z.object({ x: z.number().finite(), y: z.number().finite() }),
};
const text = z.object({
  content: z.string(),
  marks: z.array(markSchema).optional(),
});
const payloadSchema = z.object({
  mapId: z.string(),
  nodes: z
    .array(
      z.discriminatedUnion("type", [
        z.object({ ...base, type: z.literal("note"), data: text }),
        z.object({ ...base, type: z.literal("question"), data: text }),
        z.object({
          ...base,
          type: z.literal("definition"),
          data: z.object({
            content: z.string(),
            definition: z.string().optional(),
          }),
        }),
        z.object({
          ...base,
          type: z.literal("verse"),
          data: z.object({
            verseRef: z.string(),
            verseText: z.string(),
            highlights: z.array(z.string()).optional(),
            highlightColors: z.record(z.string()).optional(),
          }),
        }),
      ]),
    )
    .min(1)
    .max(2000),
  edges: z.array(
    z.object({
      id: z.string(),
      source: z.string(),
      target: z.string(),
      type: z.enum(["manual", "crossref"]).optional(),
    }),
  ),
});

function plainText(n: HodosNode): string {
  if (n.type === "verse")
    return [n.data.verseRef, n.data.verseText].filter(Boolean).join("\n");
  if (n.type === "definition")
    return [n.data.content, n.data.definition].filter(Boolean).join(" — ");
  return n.data.content;
}

/** The selected bubbles and the lines that run between them. */
export function selectedBubbles(): { nodes: HodosNode[]; edges: HodosEdge[] } {
  const s = useCanvasStore.getState();
  const nodes = s.nodes.filter((n) => n.selected);
  const ids = new Set(nodes.map((n) => n.id));
  return {
    nodes,
    edges: s.edges.filter((e) => ids.has(e.source) && ids.has(e.target)),
  };
}

const offsetBy = (nodes: HodosNode[], dx: number, dy: number) =>
  nodes.map(
    (n) =>
      ({
        ...n,
        position: { x: n.position.x + dx, y: n.position.y + dy },
      }) as HodosNode,
  );

/** Copy the selection in place, a step down and to the right. */
export function duplicateSelection(): void {
  const { nodes, edges } = selectedBubbles();
  useCanvasStore
    .getState()
    .insertCopies(offsetBy(nodes, STEP, STEP), edges, "duplicate");
}

/** The inline bubble editor holding focus, if one does. */
export function focusedBubbleEditor(target: EventTarget | null) {
  return target instanceof Element
    ? target.closest<HTMLElement>(".node-editor")
    : null;
}

export function useBubbleClipboard({
  canvasFree,
  say,
}: {
  /** False while an overlay is up — the clipboard belongs to whatever's on top. */
  canvasFree: () => boolean;
  say: (text: string) => void;
}) {
  const { screenToFlowPosition } = useReactFlow();
  const latest = useRef({ canvasFree, say, screenToFlowPosition });
  latest.current = { canvasFree, say, screenToFlowPosition };

  useEffect(() => {
    // Where the pointer is, when it's over the canvas, and whether it has been
    // moved since the last copy or paste — a deliberate "put it here".
    let pointer: { x: number; y: number } | null = null;
    let restedAt: { x: number; y: number } | null = null;
    let repeats = 0;
    const onMove = (e: PointerEvent) => {
      pointer =
        e.target instanceof Element && e.target.closest(".react-flow")
          ? { x: e.clientX, y: e.clientY }
          : null;
    };
    const pointerMoved = () =>
      !!pointer &&
      (!restedAt ||
        Math.hypot(pointer.x - restedAt.x, pointer.y - restedAt.y) > 40);

    /** Does this event belong to the canvas, rather than a field or overlay? */
    const isOurs = (target: EventTarget | null) => {
      if (!latest.current.canvasFree()) return false;
      if (!(target instanceof Element)) return true;
      if (target.closest('[role="dialog"]')) return false;
      return (
        !!focusedBubbleEditor(target) ||
        !target.closest("input, textarea, select, [contenteditable='true']")
      );
    };

    const onCopy = (e: ClipboardEvent) => {
      if (!e.clipboardData || !isOurs(e.target)) return;
      // Highlighted words are an ordinary text copy.
      if (window.getSelection()?.toString()) return;
      const cut = e.type === "cut";
      const editor = focusedBubbleEditor(e.target);
      // A caret in a bubble with nothing highlighted: copying means the bubble,
      // but cutting one out from under a writer's caret would be a nasty shock.
      if (editor && cut) return;
      editor?.blur(); // saves what's typed, so the copy is current

      const { nodes, edges } = selectedBubbles();
      if (!nodes.length) return;
      e.preventDefault();
      const store = useCanvasStore.getState();
      e.clipboardData.setData(
        BUBBLES_TYPE,
        JSON.stringify({
          mapId: store.currentMapId,
          nodes: nodes.map(({ id, type, position, data }) => ({
            id,
            type,
            position,
            data,
          })),
          edges: edges.map(({ id, source, target, type }) => ({
            id,
            source,
            target,
            type,
          })),
        }),
      );
      e.clipboardData.setData(
        "text/plain",
        nodes.map(plainText).filter(Boolean).join("\n\n"),
      );
      restedAt = pointer;
      repeats = cut ? -1 : 0; // a cut pastes back exactly where it was
      if (cut) store.removeNodes(nodes.map((n) => n.id));
      const what = nodes.length === 1 ? "Bubble" : `${nodes.length} bubbles`;
      latest.current.say(`${what} ${cut ? "cut" : "copied"}`);
    };

    const onPaste = (e: ClipboardEvent) => {
      const raw = e.clipboardData?.getData(BUBBLES_TYPE);
      if (!raw || !isOurs(e.target)) return;
      e.preventDefault();
      let payload: z.infer<typeof payloadSchema>;
      try {
        payload = payloadSchema.parse(JSON.parse(raw));
      } catch {
        latest.current.say("Those bubbles couldn't be pasted.");
        return;
      }
      focusedBubbleEditor(e.target)?.blur();

      const store = useCanvasStore.getState();
      const nodes = payload.nodes as HodosNode[];
      let dx: number;
      let dy: number;
      if (payload.mapId === store.currentMapId && !pointerMoved()) {
        repeats += 1;
        dx = dy = repeats * STEP;
      } else {
        // Centre the group on the pointer, or on the view if it's elsewhere.
        const box = document
          .querySelector(".react-flow")
          ?.getBoundingClientRect();
        const at = latest.current.screenToFlowPosition(
          pointer && pointerMoved()
            ? pointer
            : {
                x: (box?.left ?? 0) + (box?.width ?? 0) / 2,
                y: (box?.top ?? 0) + (box?.height ?? 0) / 2,
              },
        );
        const xs = nodes.map((n) => n.position.x);
        const ys = nodes.map((n) => n.position.y);
        // Positions are top-left corners; nudge by half a typical bubble.
        dx = at.x - (Math.min(...xs) + Math.max(...xs)) / 2 - 110;
        dy = at.y - (Math.min(...ys) + Math.max(...ys)) / 2 - 30;
      }
      store.insertCopies(
        offsetBy(nodes, dx, dy),
        payload.edges as HodosEdge[],
        "paste",
      );
    };

    // Capture phase: the canvas gets first look, ahead of an open editor.
    window.addEventListener("pointermove", onMove);
    window.addEventListener("copy", onCopy, true);
    window.addEventListener("cut", onCopy, true);
    window.addEventListener("paste", onPaste, true);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("copy", onCopy, true);
      window.removeEventListener("cut", onCopy, true);
      window.removeEventListener("paste", onPaste, true);
    };
  }, []);
}
