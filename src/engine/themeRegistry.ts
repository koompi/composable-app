import type { Theme } from "./types";

// Each entry is a dynamic importer — Vite emits a separate JS chunk per theme.
// Adding a new theme = adding one line here. No other file changes required.
export const themeRegistry: Record<string, () => Promise<Theme>> = {
	default: () => import("../themes/default").then((m) => m.default),
	enterprise: () => import("../themes/enterprise").then((m) => m.default),
};
