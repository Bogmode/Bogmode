"use client";
import { useEffect } from "react";
import { give } from "./store";

// Hands over a card when shown, or when its content is tapped.
export default function Give({ id, label, children }) {
  useEffect(() => { if (!children) give(id); }, [id, children]);
  return children ? <button type="button" className="give" aria-label={label} onClick={() => give(id)}>{children}</button> : null;
}
