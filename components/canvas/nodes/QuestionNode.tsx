import type { NodeProps } from "@xyflow/react";
import type { QuestionNodeType } from "@/lib/types";
import { useCanvasStore, usePrimaryNodeId } from "@/lib/store/canvas-store";
import NodeHandles from "./NodeHandles";
import NodeEditor from "./NodeEditor";
import FormattedText from "./FormattedText";
import NestBadge from "./NestBadge";
import PrimaryBadge from "./PrimaryBadge";
import EditLockBadge from "./EditLockBadge";
import { floatStyle } from "./float";

/** A question bubble — the seed of a study. Gold ?-glyph + serif text. */
export default function QuestionNode({
  id,
  data,
  selected,
}: NodeProps<QuestionNodeType>) {
  const editing = useCanvasStore((s) => s.editingNodeId) === id;
  const updateNodeData = useCanvasStore((s) => s.updateNodeData);
  const setEditing = useCanvasStore((s) => s.setEditing);
  const isPrimary = usePrimaryNodeId() === id;

  return (
    <div
      className={`relative ${editing ? "" : "floaty"}`}
      style={floatStyle(id)}
    >
      <NestBadge id={id} />
      <PrimaryBadge show={isPrimary} />
      <EditLockBadge id={id} />
      <div
        className={`bubble flex max-w-xs items-center gap-3 rounded-full border bg-parchment py-2.5 pl-3 pr-6 ${
          selected ? "bubble-selected border-gold" : "border-rule"
        } ${isPrimary ? "node-primary" : ""}`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10">
          <span className="font-serif text-sm leading-none text-gold">?</span>
        </span>
        {editing ? (
          <NodeEditor
            value={data.content}
            marks={data.marks}
            placeholder="What are you wondering?"
            className="w-52 font-serif text-base leading-snug text-ink"
            onCommit={(v, marks) => {
              updateNodeData(id, { content: v, marks });
              setEditing(null);
            }}
          />
        ) : (
          <p className="font-serif text-base leading-snug text-ink">
            {data.content ? (
              <FormattedText text={data.content} marks={data.marks} />
            ) : (
              <span className="text-ink-muted/60">New question</span>
            )}
          </p>
        )}
        <NodeHandles />
      </div>
    </div>
  );
}
