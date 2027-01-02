import type { ReactNode } from "react";
import { Atmosphere } from "./atmosphere";

/**
 * The light. One per screen, behind the one thing that matters most there. Words on it are white.
 * up, from 0 to 1, opens the light. It is never shown as a score.
 * Give it, or something around it, a life color class.
 */
export function Lit({ up, full, children, className = "", as: Tag = "section", ...rest }: { up: number; full?: boolean; children: ReactNode; className?: string; as?: "section" | "div" | "header" | "article"; "aria-label"?: string }) {
  return (
    <Tag className={`lit lit-card rounded-card ${className}`} {...rest}>
      <Atmosphere up={up} full={full} />
      {children}
    </Tag>
  );
}
