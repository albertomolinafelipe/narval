"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useProfileEdit } from "./edit-context";

/** Collapsed height in pixels. Enough for a few paragraphs to make their case. */
const MAX_HEIGHT = 420;

/**
 * Caps a long body and offers to open it.
 *
 * A founder with a lot to say should not cost the reader the rest of the
 * profile: an unbounded story pushes the product, the team and the ask below
 * the fold and leaves the column beside it empty. Capped, every profile opens
 * at roughly the same size whatever its author wrote.
 *
 * The owner is never capped — they are here to edit the text, and they cannot
 * edit what is cut off.
 */
export function CollapsibleBody({ children }: { children: ReactNode }) {
  const { isOwner } = useProfileEdit();
  const inner = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [open, setOpen] = useState(false);

  // Measured, not guessed from the character count: the same text is twice as
  // tall in a narrow column, and markdown headings and lists change the height
  // again. The ref sits on the inner element, which keeps its natural height
  // whether or not the outer one is clamped, so opening it does not make the
  // control that opened it disappear.
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => setOverflows(el.scrollHeight > MAX_HEIGHT + 48);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (isOwner) return <>{children}</>;

  return (
    <>
      <div
        className="relative overflow-hidden"
        style={{ maxHeight: open || !overflows ? undefined : MAX_HEIGHT }}
      >
        <div ref={inner}>{children}</div>
        {overflows && !open && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-bg to-transparent"
          />
        )}
      </div>

      {overflows && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-3 flex items-center gap-1 text-sm font-medium text-brand transition hover:underline"
        >
          {open ? "Show less" : "Read more"}
          <ChevronDown
            size={15}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </>
  );
}
