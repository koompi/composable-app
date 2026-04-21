import { themeRegistry } from "../engine/themeRegistry";
import { useThemeSwitcher } from "../engine/ThemeContext";

export const ThemeSwitcher = () => {
	const setThemeId = useThemeSwitcher();
	const themes = Object.keys(themeRegistry);

	return (
		<div className="theme-switcher">
			{themes.map((id) => (
				<button key={id} onClick={() => setThemeId(id)}>
					{id}
				</button>
			))}
		</div>
	);
};
