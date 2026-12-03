import type { TextStyle, ViewStyle } from 'react-native';

// Centralised theme definitions for colours, spacing and other constants.
// This file centralises colour palette and common spacing values used
// throughout the application to ensure a consistent look and feel.  If you
// need to tweak the visual style of the app simply adjust values here
// without hunting through individual screens.

export const colors = {
  /** Primary brand colour used for buttons and highlights. */
  primary: '#00B878',
  /** Secondary action colour, often used for success or positive actions. */
  secondary: '#008F63',
  /** Accent colour used sparingly for call‑out elements. */
  accent: '#0EA5A4',
  /** Neutral very light background colour. */
  light: '#F9FAFB',
  /** Default screen background colour. */
  background: '#f6f6f6',
  /** Slightly different neutral surface (e.g. cards) */
  paper: '#f8fafc',
  /** Surface background for chips, pills, subtle containers. */
  surface: '#F3F8F5',
  /** Pure white */
  white: '#ffffff',
  /** Card and input surface, distinct from white action foregrounds. */
  card: '#ffffff',
  /** Pure black */
  black: '#000000',
  /** Dark text colour for headings. */
  dark: '#202B27',
  /** Medium grey for secondary text. */
  grey: '#6b7280',
  /** Muted grey for placeholders and hints. */
  greyMuted: '#9ca3af',
  /** Light grey for borders and backgrounds. */
  greyLight: '#e5e7eb',
  /** Subtle border grey */
  greyBorder: '#d1d5db',
  /** Lighter primary tints for backgrounds */
  primaryLight: '#DDF8EC',
  primarySoft: '#F0FBF6',
  /** Primary border/tint */
  primaryBorder: '#A7E8CB',
  /** Info/light blue background tint */
  infoLight: '#e0f2fe',
  /** Error colour for destructive or negative actions. */
  error: '#ef4444',
  /** Warning/alert colour used occasionally. */
  warning: '#facc15',
  /** Light warning tint for badges and subtle backgrounds. */
  warningLight: '#fef3c7',
  errorLight: '#fef2f2',
  errorBorder: '#fecaca',
  overlay: 'rgba(255, 255, 255, 0.35)',
  /** Success colour for completed tasks. */
  success: '#00B878',
  /** Dark success colour for high-emphasis positive actions. */
  successDark: '#008F63',
  /** Success light background tint */
  successLight: '#DDF8EC',
  /** Additional brand/support colours */
  amber: '#f59e0b',
  violet: '#8b5cf6',
  violetStrong: '#a855f7',
};

export type ThemeColors = { [Key in keyof typeof colors]: string };

export function getThemeColors(isDark: boolean): ThemeColors {
  if (!isDark) return colors;
  return {
    ...colors,
    light: '#18211c',
    background: '#101713',
    paper: '#1b2620',
    surface: '#202c25',
    card: '#1b2620',
    dark: '#e7f1eb',
    grey: '#b1bfb6',
    greyMuted: '#87968d',
    greyLight: '#334239',
    greyBorder: '#425147',
    primaryLight: '#173b2e',
    primarySoft: '#15261e',
    primaryBorder: '#2b6f53',
    infoLight: '#172c36',
    warningLight: '#392f16',
    errorLight: '#3b1f20',
    errorBorder: '#6b3032',
    overlay: 'rgba(0, 0, 0, 0.45)',
    successLight: '#15382b',
  };
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  /** Slightly larger than md, commonly used for 14px paddings */
  mdPlus: 14,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const textStyles = {
  brandLogo: {
    fontSize: 22,
    fontFamily: 'Quicksand-Bold',
    color: colors.primary,
    textTransform: 'lowercase',
  } satisfies TextStyle,
};

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
};

export const sizes = {
  /** Right padding to accommodate input adornments (icons/spinners) */
  inputRightPadding: 36,
};

// Common light tints used for cards, chips and category tiles
export const tints = {
  purpleSoft: '#f5f3ff',
  blueSoft: '#eff6ff',
  greenSoft: '#ecfdf5',
  orangeSoft: '#ffedd5',
  amberSoft: '#fffbeb',
};

export function getThemeTints(isDark: boolean) {
  if (!isDark) return tints;
  return {
    purpleSoft: '#2a2340',
    blueSoft: '#1b2b40',
    greenSoft: '#17382b',
    orangeSoft: '#3a281a',
    amberSoft: '#3b3219',
  };
}

export type ThemeTints = ReturnType<typeof getThemeTints>;


export const shadows = {
  /** Hairline lift — used for resting cards such as work request cards. */
  sm: {
    boxShadow: '0px 1px 3px rgba(17, 24, 39, 0.05)',
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  /** Default lift for interactive surfaces: grid tiles, search bars, banners. */
  md: {
    boxShadow: '0px 2px 6px rgba(17, 24, 39, 0.06)',
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  /** Stronger lift for floating/hero surfaces. */
  lg: {
    boxShadow: '0px 6px 16px rgba(17, 24, 39, 0.08)',
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  /** Brand tinted glow used to highlight important/active surfaces. */
  focus: {
    boxShadow: '0px 4px 12px rgba(37, 99, 235, 0.18)',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;



export const borders = {
  /** Neutral hairline — default for elevated cards. */
  subtle: {
    borderWidth: 1,
    borderColor: colors.greyLight,
  },
  /** Slightly darker hairline for denser lists. */
  strong: {
    borderWidth: 1,
    borderColor: colors.greyBorder,
  },
  /** Brand tinted edge for selected/active items. */
  accent: {
    borderWidth: 2,
    borderColor: colors.primaryBorder,
  },
  /** Emphasised selection ring (thicker on purpose). */
  selected: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
} as const;


export function getSurfaces(colors: ThemeColors) {
  return {
    /** Resting card surface: elevated fill, hairline border, soft shadow. */
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.greyLight,
      ...shadows.sm,
    },
    /** Grid tile surface: slightly larger radius and a stronger lift. */
    tile: {
      backgroundColor: colors.card,
      borderRadius: radius.xl + 2,
      borderWidth: 1,
      borderColor: colors.greyLight,
      ...shadows.md,
    },
    /** Input/search field surface: pill-ish radius, soft lift. */
    field: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.greyLight,
      ...shadows.md,
    },
    /** Accented surface for highlighted/active content (unread rows etc). */
    highlight: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      borderWidth: 2,
      borderColor: colors.primaryBorder,
      ...shadows.sm,
    },
    /** Removes the lift again — useful for skeletons or pressed states. */
    flat: {
      elevation: 0,
      shadowOpacity: 0,
      boxShadow: 'none',
      borderWidth: 0,
    } as ViewStyle,
  } satisfies Record<string, ViewStyle>;
}

export type ThemeSurfaces = ReturnType<typeof getSurfaces>;

export const surfaces = getSurfaces(colors);