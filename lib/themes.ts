export type ThemeKey =
  | "amber"
  | "nord"
  | "tokyo"
  | "rose"
  | "gruvbox"
  | "lavender";

export type ThemeMode = "dark" | "light";

export type ThemePalette = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
};

export type ThemeDefinition = {
  key: ThemeKey;
  label: string;
  name: string;
  dark: ThemePalette;
  light: ThemePalette;
};

export const DEFAULT_THEME: ThemeKey = "lavender";
export const DEFAULT_MODE: ThemeMode = "dark";

export const THEME_STORAGE_KEY = "itsdevesh-theme";
export const MODE_STORAGE_KEY = "itsdevesh-mode";

export const THEMES: Record<ThemeKey, ThemeDefinition> = {
  amber: {
    key: "amber",
    label: "amber",
    name: "Phosphor Amber",
    dark: {
      bg: "#0b0a09",
      surface: "rgba(26, 23, 19, 0.58)",
      text: "#f2ede4",
      muted: "#9b9182",
      border: "rgba(212, 163, 89, 0.22)",
      accent: "#d4a359",
    },
    light: {
      bg: "#f7f2e8",
      surface: "rgba(235, 227, 212, 0.65)",
      text: "#1f1a14",
      muted: "#6e6253",
      border: "rgba(122, 90, 48, 0.24)",
      accent: "#9a6b2f",
    },
  },
  nord: {
    key: "nord",
    label: "nord",
    name: "Nord",
    dark: {
      bg: "#242933",
      surface: "rgba(46, 52, 64, 0.60)",
      text: "#eceff4",
      muted: "#9aa5b8",
      border: "rgba(136, 192, 208, 0.22)",
      accent: "#88c0d0",
    },
    light: {
      bg: "#eceff4",
      surface: "rgba(229, 233, 240, 0.68)",
      text: "#2e3440",
      muted: "#5d677a",
      border: "rgba(76, 86, 106, 0.22)",
      accent: "#5e81ac",
    },
  },
  tokyo: {
    key: "tokyo",
    label: "tokyo",
    name: "Tokyo Night",
    dark: {
      bg: "#13141c",
      surface: "rgba(26, 27, 38, 0.62)",
      text: "#c0caf5",
      muted: "#787c99",
      border: "rgba(122, 162, 247, 0.22)",
      accent: "#bb9af7",
    },
    light: {
      bg: "#e6e7ed",
      surface: "rgba(213, 214, 219, 0.65)",
      text: "#272b42",
      muted: "#5c607a",
      border: "rgba(55, 96, 191, 0.22)",
      accent: "#3760bf",
    },
  },
  rose: {
    key: "rose",
    label: "rosé",
    name: "Rosé Pine",
    dark: {
      bg: "#191724",
      surface: "rgba(31, 29, 46, 0.62)",
      text: "#e0def4",
      muted: "#908caa",
      border: "rgba(235, 188, 186, 0.22)",
      accent: "#ebbcba",
    },
    light: {
      bg: "#faf4ed",
      surface: "rgba(242, 233, 225, 0.68)",
      text: "#575279",
      muted: "#797593",
      border: "rgba(144, 122, 169, 0.22)",
      accent: "#907aa9",
    },
  },
  gruvbox: {
    key: "gruvbox",
    label: "gruvbox",
    name: "Gruvbox",
    dark: {
      bg: "#1d2021",
      surface: "rgba(40, 40, 40, 0.62)",
      text: "#ebdbb2",
      muted: "#a89984",
      border: "rgba(215, 153, 33, 0.24)",
      accent: "#d79921",
    },
    light: {
      bg: "#fbf1c7",
      surface: "rgba(235, 219, 178, 0.62)",
      text: "#3c3836",
      muted: "#665c54",
      border: "rgba(143, 63, 113, 0.22)",
      accent: "#b57614",
    },
  },
  lavender: {
    key: "lavender",
    label: "lavender",
    name: "Lavender",
    dark: {
      bg: "#0e0e14",
      surface: "rgba(28, 27, 38, 0.58)",
      text: "#eeeaf7",
      muted: "#938ea8",
      border: "rgba(167, 155, 235, 0.22)",
      accent: "#a79beb",
    },
    light: {
      bg: "#f6f4ee",
      surface: "rgba(234, 230, 221, 0.65)",
      text: "#1e2028",
      muted: "#606478",
      border: "rgba(82, 91, 136, 0.22)",
      accent: "#525b88",
    },
  },
};

export const THEME_ORDER: ThemeKey[] = [
  "amber",
  "nord",
  "tokyo",
  "rose",
  "gruvbox",
  "lavender",
];

export function isThemeKey(value: string | null | undefined): value is ThemeKey {
  return Boolean(value && value in THEMES);
}

export function isThemeMode(value: string | null | undefined): value is ThemeMode {
  return value === "dark" || value === "light";
}
