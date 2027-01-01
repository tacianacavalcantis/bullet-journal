import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export function IconPlus({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function IconCheck({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function IconTrash({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.2A1.5 1.5 0 008.8 20.5h6.4a1.5 1.5 0 001.5-1.3L17.5 7M10 11v5.5M14 11v5.5" />
    </Svg>
  );
}

export function IconX({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

export function IconEdit({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M4 20l4.2-1 10.3-10.3a2.1 2.1 0 00-3-3L5.2 16 4 20zM13.8 7.4l3 3" />
    </Svg>
  );
}

export function IconRepeat({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M17 3l3 3-3 3M4 12V9a3 3 0 013-3h13M7 21l-3-3 3-3M20 12v3a3 3 0 01-3 3H4" />
    </Svg>
  );
}

export function IconChevronLeft({
  className = "h-4 w-4",
  ...props
}: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M15 5l-7 7 7 7" />
    </Svg>
  );
}

export function IconChevronRight({
  className = "h-4 w-4",
  ...props
}: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M9 5l7 7-7 7" />
    </Svg>
  );
}

export function IconDroplet({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M12 3.5s6 6.2 6 10.5a6 6 0 11-12 0c0-4.3 6-10.5 6-10.5z" />
    </Svg>
  );
}

export function IconLeaf({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19c2-4 5-7 9-9" />
    </Svg>
  );
}

export function IconArchive({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M4 8h16v11.5H4zM3 4.5h18V8H3zM9.5 12.5h5" />
    </Svg>
  );
}

export function IconCalendar({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <Svg className={className} {...props}>
      <path d="M5 6.5h14a1 1 0 011 1V19a1 1 0 01-1 1H5a1 1 0 01-1-1V7.5a1 1 0 011-1zM8 4v4M16 4v4M4 11h16" />
    </Svg>
  );
}
