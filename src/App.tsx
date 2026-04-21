import "./App.css";
import { Counter } from "./contexts/Counter";
import { Layout } from "./components/Layout";
import { ProductCard } from "./components/ProductCard";
import { ThemeSwitcher } from "./components/ThemeSwitcher";
import { getRuntimeThemeId } from "./engine/config";
import { ThemeProvider } from "./engine/ThemeContext";

// Developer-facing variant.
// Declare WHAT content exists using bridge components.
// The active theme decides WHERE and HOW everything is arranged.
function App() {
	return (
		<ThemeProvider themeId={getRuntimeThemeId()}>
			<Layout.Shell>
				<Counter.Provider defaultValue={0}>
					<Counter.Increment />
				</Counter.Provider>
				<ProductCard.Root id="KB-001" name="Mechanical Keyboard" price={149} />
				<ProductCard.Root id="MS-002" name="Wireless Mouse" price={59.99} />
				<ThemeSwitcher />
			</Layout.Shell>
		</ThemeProvider>
	);
}

export default App;
