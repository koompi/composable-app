// End-user customization variant.
// The page layout and content are driven entirely by a JSON config.
// Users can edit it manually via PageEditor or describe changes in plain English via AiChat.
import "./App.css";
import { AiChat } from "./components/AiChat";
import { DynamicRenderer } from "./components/DynamicRenderer";
import { Layout } from "./components/Layout";
import { PageEditor } from "./components/PageEditor";
import { ThemeSwitcher } from "./components/ThemeSwitcher";
import { getRuntimeThemeId } from "./engine/config";
import { ThemeProvider } from "./engine/ThemeContext";
import { usePageConfig } from "./engine/usePageConfig";

function AppContent() {
	const { config, update, reset } = usePageConfig();

	return (
		<Layout.Shell>
			<DynamicRenderer node={config.root} />
			<div className="enduser-toolbar">
				<ThemeSwitcher />
				<PageEditor config={config} onSave={update} onReset={reset} />
			</div>
			<AiChat config={config} onUpdate={update} />
		</Layout.Shell>
	);
}

export default function App() {
	return (
		<ThemeProvider themeId={getRuntimeThemeId()}>
			<AppContent />
		</ThemeProvider>
	);
}
