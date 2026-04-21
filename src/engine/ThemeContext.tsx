/* eslint-disable react-refresh/only-export-components */
import {
	createContext,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { themeRegistry } from "./themeRegistry";
import type { Theme } from "./types";

// Slot-level override: each domain key is optional, and within a domain
// each slot is optional — but slots themselves are never partially applied.
export type ThemeOverride = {
	[Domain in keyof Theme]?: Partial<Theme[Domain]>;
};

const ThemeContext = createContext<Theme | undefined>(undefined);
const ThemeSwitcherContext = createContext<(id: string) => void>(() => {});

// themeId is resolved at runtime (from server config, URL param, etc.)
// The matching theme chunk is fetched on demand — no recompile needed to switch.
export const ThemeProvider = ({
	themeId: initialThemeId,
	children,
}: {
	themeId: string;
	children: ReactNode;
}) => {
	const [themeId, setThemeId] = useState(initialThemeId);
	const [theme, setTheme] = useState<Theme | undefined>(undefined);

	useEffect(() => {
		const loader = themeRegistry[themeId] ?? themeRegistry["default"];
		loader().then(setTheme);
	}, [themeId]);

	if (!theme) return null;

	return (
		<ThemeSwitcherContext.Provider value={setThemeId}>
			<ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
		</ThemeSwitcherContext.Provider>
	);
};

export const useTheme = (): Theme => {
	const ctx = useContext(ThemeContext);
	if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
	return ctx;
};

export const useThemeSwitcher = () => useContext(ThemeSwitcherContext);
