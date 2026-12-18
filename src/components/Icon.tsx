// Google Material Symbols icon (https://fonts.google.com/icons).
// The Material Symbols Outlined font is loaded in index.html. Pass the icon's
// name exactly as fonts.google.com/icons lists it, in snake_case:
//   <Icon name="arrow_forward" />
//   <Icon name="shopping_bag" filled size={20} />
//   <Icon name="close" label="Close menu" />
// Icons inherit the surrounding text colour (currentColor). Without `label`
// the icon is decorative and hidden from screen readers; give it a label when
// it is the only thing explaining a control (e.g. an icon-only button).
import type { CSSProperties } from "react";
import styles from "./Icon.module.css";

type IconProps = {
  /** Icon name from fonts.google.com/icons, e.g. "arrow_forward". */
  name: string;
  /** Size in px. Defaults to 1em, so it scales with the surrounding text. */
  size?: number;
  /** Stroke weight, 100–700. Defaults to 400. */
  weight?: number;
  /** Use the solid (filled) variant. */
  filled?: boolean;
  /** Accessible name. Omit for decorative icons. */
  label?: string;
  className?: string;
};

export default function Icon({ name, size, weight = 400, filled = false, label, className }: IconProps) {
  const style: CSSProperties = {
    fontSize: size ? `${size}px` : undefined,
    fontVariationSettings: `"FILL" ${filled ? 1 : 0}, "wght" ${weight}, "GRAD" 0, "opsz" 24`,
  };
  return (
    <span
      className={className ? `${styles.icon} ${className}` : styles.icon}
      style={style}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {name}
    </span>
  );
}
