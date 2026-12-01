import { cn } from "@/lib/utils";

interface Props {
  slug: string;
  className?: string;
}

export function PlatformIcon({ slug, className }: Props) {
  const common = {
    viewBox: "0 0 24 24",
    className: cn("h-5 w-5", className),
    "aria-hidden": true as const,
  };

  switch (slug) {
    case "youtube":
      return (
        <svg {...common} fill="currentColor">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" />
          <path d="M10 8.6 16 12l-6 3.4z" fill="#ffffff" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common} fill="currentColor">
          <path d="M13.6 22v-8.1h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.6 1.7-1.6h1.5V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.4H7.6v3.2h2.8V22z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="3" width="18" height="18" rx="5.2" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common} fill="currentColor">
          <path d="M15.5 3h-2.7v11.4a2.4 2.4 0 1 1-2-2.35V9.3a5.1 5.1 0 1 0 4.7 5.08V8.6a5.6 5.6 0 0 0 3.3 1.06V6.95A3.55 3.55 0 0 1 15.5 3z" />
        </svg>
      );
    case "x":
      return (
        <svg {...common} fill="currentColor">
          <path d="M17.7 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.1h1.7L7.5 4.8H5.7z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg {...common} fill="currentColor">
          <path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.9-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.2-.9 3.5-.2 1 .5 1.9 1.5 1.9 1.8 0 3.2-1.9 3.2-4.7 0-2.4-1.8-4.1-4.3-4.1-2.9 0-4.6 2.2-4.6 4.5 0 .9.3 1.8.8 2.4.1.1.1.2.1.3l-.3 1.1c0 .2-.2.2-.4.1-1.2-.6-2-2.4-2-3.9 0-3.2 2.3-6.1 6.6-6.1 3.5 0 6.2 2.5 6.2 5.8 0 3.5-2.2 6.3-5.2 6.3-1 0-2-.5-2.3-1.1l-.6 2.4c-.2.9-.8 2-1.2 2.7A10 10 0 1 0 12 2z" />
        </svg>
      );
    case "reddit":
      return (
        <svg {...common} fill="currentColor">
          <circle cx="12" cy="13.4" r="7.4" />
          <circle cx="9.3" cy="12.6" r="1.25" fill="#ffffff" />
          <circle cx="14.7" cy="12.6" r="1.25" fill="#ffffff" />
          <path d="M8.4 15.4c1 .9 2.2 1.4 3.6 1.4s2.6-.5 3.6-1.4" stroke="#ffffff" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <circle cx="18.6" cy="9.2" r="1.6" fill="currentColor" />
          <path d="M12 6 13.4 3.2l3 .6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <circle cx="5.4" cy="10.4" r="1.4" fill="currentColor" />
        </svg>
      );
    case "vimeo":
      return (
        <svg {...common} fill="currentColor">
          <path d="M22 7.4c-.1 2-1.5 4.8-4.2 8.3-2.8 3.7-5.2 5.5-7.1 5.5-1.2 0-2.2-1.1-3-3.3l-1.6-6c-.6-2.2-1.2-3.3-1.9-3.3-.2 0-.7.3-1.5.9L1.6 8.3l2.8-2.5c1.3-1.1 2.2-1.7 2.9-1.8 1.5-.1 2.4.9 2.8 3 .4 2.3.6 3.7.8 4.3.4 1.9.9 2.9 1.4 2.9.4 0 1-.6 1.8-1.9.8-1.3 1.2-2.2 1.3-2.9.1-1.1-.3-1.6-1.3-1.6-.5 0-1 .1-1.5.3 1-3.2 2.8-4.8 5.6-4.7 2 0 3 1.4 2.8 4.1z" />
        </svg>
      );
    case "dailymotion":
      return (
        <svg {...common} fill="currentColor">
          <path d="M21 3h-3.4v5.3A5.4 5.4 0 0 0 13.3 6C9.8 6 7 9 7 13s2.8 7 6.3 7c1.8 0 3.3-.8 4.3-2v1.6H21zM13.8 16.8c-2 0-3.4-1.6-3.4-3.8s1.4-3.8 3.4-3.8 3.4 1.6 3.4 3.8-1.4 3.8-3.4 3.8z" />
          <circle cx="3.8" cy="13" r="1.9" />
        </svg>
      );
    default:
      return (
        <svg {...common} fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      );
  }
}

export function PlatformBadge({
  slug,
  color,
  name,
  size = "md",
}: {
  slug: string;
  color: string;
  name?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const icon = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl border",
        dims,
      )}
      style={{
        color,
        borderColor: `${color}44`,
        backgroundColor: `${color}18`,
      }}
      title={name}
    >
      <PlatformIcon slug={slug} className={icon} />
    </span>
  );
}
