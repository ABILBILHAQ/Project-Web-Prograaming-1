import { cn } from "@/lib/utils";

interface SchoolIconProps {
  /** Ukuran ikon dalam piksel (default 24, sama seperti bawaan Material Symbols). */
  size?: number;
  className?: string;
}

/**
 * Ikon "school" dari Google Material Symbols (Outlined).
 * Font-nya dimuat lewat <link> Google Fonts di index.html.
 */
export const SchoolIcon = ({ size = 24, className }: SchoolIconProps) => (
  <span
    aria-hidden="true"
    className={cn("material-symbols-outlined inline-block shrink-0 select-none leading-none", className)}
    style={{
      fontSize: size,
      width: size,
      height: size,
      lineHeight: 1,
      fontVariationSettings: "'FILL' 0, 'wght' 500, 'GRAD' 0, 'opsz' 24",
    }}
  >
    school
  </span>
);
