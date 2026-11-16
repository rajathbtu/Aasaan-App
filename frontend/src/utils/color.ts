/**
 * Colour helpers shared across the app.
 */

/** Converts '#RGB' or '#RRGGBB' into the same colour with the given alpha (0-1). */
export const hexWithAlpha = (hex: string, alpha: number): string => {
  let r: string;
  let g: string;
  let b: string;
  if (hex.length === 4) {
    r = hex[1] + hex[1];
    g = hex[2] + hex[2];
    b = hex[3] + hex[3];
  } else {
    r = hex.slice(1, 3);
    g = hex.slice(3, 5);
    b = hex.slice(5, 7);
  }
  const a = Math.round(Math.min(Math.max(alpha, 0), 1) * 255)
    .toString(16)
    .padStart(2, '0');
  return `#${r}${g}${b}${a}`;
};
