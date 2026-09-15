import type { SVGProps } from "react";

type IconName = "arrow" | "check" | "sparkles" | "chart" | "heart" | "box" | "quote";

type Props = SVGProps<SVGSVGElement> & { name: IconName };

export function Icon({ name, ...props }: Props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false" {...props}>
      {name === "arrow" && <path d="M4 12h15m-6-6 6 6-6 6" />}
      {name === "check" && <path d="m5 12 4 4L19 6" />}
      {name === "sparkles" && <><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" /><path d="m20 2 .6 1.4L22 4l-1.4.6L20 6l-.6-1.4L18 4l1.4-.6L20 2Z" /></>}
      {name === "chart" && <><path d="M4 3v17h17M8 15v-4m5 4V8m5 7V5" /></>}
      {name === "heart" && <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />}
      {name === "box" && <><path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm-9 5 9 5 9-5m-9 5v9M8 5l9 5v4" /></>}
      {name === "quote" && <><path d="M10 5H4v7h4c0 3-1 4-4 5v2c5-1 6-4 6-8V5Zm10 0h-6v7h4c0 3-1 4-4 5v2c5-1 6-4 6-8V5Z" /></>}
    </svg>
  );
}

export function DoodleArrow({ className }: { className?: string }) {
  return (
    <svg className={className} width="116" height="88" viewBox="0 0 116 88"
      fill="none" aria-hidden="true" focusable="false">
      <path d="M9 8c-18 41 22 71 89 56M81 53l21 10-11 17"
        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
