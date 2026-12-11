import { cn } from "@/lib/utils";

interface MaterialIconProps {
  /** Ukuran ikon dalam piksel (default 24, sama seperti bawaan Material Symbols). */
  size?: number;
  className?: string;
}

const MaterialSymbol = ({
  name,
  size = 24,
  className,
}: MaterialIconProps & { name: "school" | "menu" | "close" }) => (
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
    {name}
  </span>
);

/**
 * Ikon "school" dari Google Material Symbols (Outlined).
 */
export const SchoolIcon = ({ size = 24, className }: MaterialIconProps) => (
  <MaterialSymbol name="school" size={size} className={className} />
);

/**
 * Ikon "menu" (hamburger) dari Google Material Symbols (Outlined) untuk navbar mobile.
 */
export const MenuIcon = ({ size = 24, className }: MaterialIconProps) => (
  <MaterialSymbol name="menu" size={size} className={className} />
);
