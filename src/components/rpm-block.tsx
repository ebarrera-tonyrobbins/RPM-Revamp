import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import type { Block } from "@/lib/rpm";

export function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="shrink-0">
      <path
        d="M8 1.6l1.95 4.1 4.5.57-3.3 3.1.85 4.45L8 11.65l-4 2.17.85-4.45-3.3-3.1 4.5-.57z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * One RPM block. It is read in thinking order (Result, Purpose, actions). On wide screens
 * the course's layout applies: actions on the left, the Result in the middle, Purpose on the right.
 */
export function RpmBlock({ block, footer }: { block: Block; footer?: ReactNode }) {
  const actions = [...block.actions].sort((a, b) => Number(b.must) - Number(a.must));
  return (
    <Card as="article" aria-label={block.result}>
      <CardContent>
        <div className="grid gap-6 p-2 md:grid-cols-[1.1fr_1.3fr_0.8fr] md:gap-8 md:p-4">
          <section className="md:order-2">
            <h3 className="mb-2 text-label text-muted">What do I really want?</h3>
            <p className="text-heading font-semibold tracking-tight text-balance text-ink wrap-anywhere">{block.result}</p>
          </section>
          <section className="md:order-3">
            <h3 className="mb-2 text-label text-muted">Why is it a must?</h3>
            <p className="text-body text-ink wrap-anywhere">{block.purpose || "No reason yet"}</p>
          </section>
          <section className="md:order-1">
            <h3 className="mb-2 text-label text-muted">How do I get there?</h3>
            <ul>
              {actions.map((action) => (
                <li key={action.id} className="flex items-start gap-2 border-b border-line py-2 text-label text-ink last:border-0">
                  <span className={`min-w-0 flex-1 wrap-anywhere ${action.must ? "font-semibold" : ""}`}>{action.text}</span>
                  {action.must && (
                    <span className="flex items-center gap-1 font-semibold">
                      <Star filled /> Must
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </CardContent>
      {footer}
    </Card>
  );
}
