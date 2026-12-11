"use client";

import { useEffect, useRef } from "react";

/**
 * Renders a raw, admin-approved ad creative (HTML + <script>). Scripts inside
 * HTML set via innerHTML do not execute, so we re-create them as live nodes.
 */
export function AdHtml({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    host.innerHTML = html;
    const scripts = Array.from(host.querySelectorAll("script"));
    for (const old of scripts) {
      const script = document.createElement("script");
      for (const attr of Array.from(old.attributes)) {
        script.setAttribute(attr.name, attr.value);
      }
      script.text = old.textContent ?? "";
      old.replaceWith(script);
    }
  }, [html]);

  return <div ref={ref} className={className ? `max-w-full overflow-hidden ${className}` : "max-w-full overflow-hidden"} />;
}
