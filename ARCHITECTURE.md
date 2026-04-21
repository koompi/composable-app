# Composable App — Architecture Guide

> **Audience:** Experienced React developers comfortable with hooks, context, and component patterns. This document explains a different way of thinking about the relationship between data, structure, and presentation.

---

## The Core Problem With Traditional UI

In a typical React app, a component owns everything:

```tsx
// Traditional — data, markup, and style fused into one
const CounterButton = ({
	onClick,
	label,
}: {
	onClick: () => void;
	label: string;
}) => (
	<button
		className="rounded-full bg-blue-500 px-4 py-2 text-white"
		onClick={onClick}
	>
		{label}
	</button>
);
```

This is fine for a single product. But consider:

- A **consumer storefront** needs a pill-style button with a hover glow.
- An **enterprise dashboard** needs a compact row with a SKU code and approval workflow.
- Both need the same increment/decrement logic.
- The marketing team wants to **switch themes without a deploy**.
- An end-user should be able to **rearrange the page without writing code**.

At that point, the fusion of logic + presentation + layout becomes a hard wall.

---

## The Three-Layer Model

This architecture separates a UI component into three distinct concerns. The **Counter** domain is used as the running example throughout.

```
┌─────────────────────────────────────────────────────┐
│  Layer 3 — Presentation (Theme Slots)               │
│  "What does it look like?"                          │
│  src/themes/default/   src/themes/enterprise/       │
├─────────────────────────────────────────────────────┤
│  Layer 2 — Bridge (Compound Components)             │
│  "Wire the right visuals to the right data"         │
│  src/contexts/Counter.tsx   src/components/Layout   │
├─────────────────────────────────────────────────────┤
│  Layer 1 — Data (State + Logic)                     │
│  "What data exists and how does it change?"         │
│  CounterContext inside Counter.tsx                  │
└─────────────────────────────────────────────────────┘
```

Each layer has a strict rule: **it only knows about the layers below it.** Presentation knows nothing about data. The bridge knows nothing about visual styling.

---

## Layer 1 — Data

```ts
// src/contexts/Counter.tsx (data section only)
const CounterProvider = ({ children, defaultValue = 0 }) => {
  const [value, setValue] = useState(defaultValue);
  const increment = () => setValue(v => v + 1);
  const decrement = () => setValue(v => v - 1);

  return (
    <CounterContext.Provider value={{ value, increment, decrement }}>
      {children}
    </CounterContext.Provider>
  );
};
```

Pure state. No JSX that produces visual output. `useCounter()` is the only way to read or mutate this state. No CSS class is ever referenced here.

---

## Layer 2 — The Bridge

The bridge is the most important layer to understand. It is a **compound component namespace** whose members:

1. Call `useCounter()` to get data.
2. Call `useTheme()` to get the currently active visual component.
3. Forward data as props into the visual component.

```ts
// src/contexts/Counter.tsx (bridge section)
const Increment = ({ children }: { children?: ReactNode }) => {
  const { increment, value } = useCounter();                 // ← data layer
  const { Counter: { Button: ButtonUI } } = useTheme();     // ← presentation layer

  return <ButtonUI onClick={increment} value={value}>{children}</ButtonUI>;
};
```

The caller never touches `ButtonUI` directly. When you write `<Counter.Increment />`, you always get the right button for the active theme — no conditional logic, no prop drilling.

```tsx
// Usage is identical regardless of theme
<Counter.Provider defaultValue={5}>
	<Counter.Increment />
	<Counter.Value />
	<Counter.Decrement />
</Counter.Provider>
```

This is the **asChild / headless pattern** taken one step further: the visual slot is injected by the engine, not passed as a prop.

---

## Layer 3 — Presentation (Theme Slots)

A theme is just a plain object that satisfies the `Theme` contract:

```ts
// src/engine/types.ts
export type Theme = {
	Layout: { Shell: ComponentType<ShellProps> };
	Counter: {
		Button: ComponentType<CounterButtonProps>;
		Value: ComponentType<CounterValueProps>;
	};
	ProductCard: { Root: ComponentType<ProductCardProps> };
};
```

A default theme fulfills this contract with consumer-facing visuals. An enterprise theme fulfills the same contract with a completely different visual language — sidebar navigation, SKU data rows, compact quantity inputs. The `Theme` type is the compile-time guarantee that a theme is complete.

```ts
// src/themes/default/index.ts
const DefaultTheme: Theme = {
	Layout: { Shell: DefaultShell },
	Counter: { Button: DefaultButton, Value: DefaultValue },
	ProductCard: { Root: DefaultProductCard },
};
```

Adding a new domain (e.g., `Cart`) means adding one key to the `Theme` type, then implementing it in each theme file. The bridge and engine require no changes.

---

## The Engine — Runtime Theme Switching

Themes are loaded on demand using dynamic imports. Vite emits a separate JS chunk per theme, so no unused theme code is ever shipped to users who don't need it.

```ts
// src/engine/themeRegistry.ts
export const themeRegistry: Record<string, () => Promise<Theme>> = {
	default: () => import("../themes/default").then((m) => m.default),
	enterprise: () => import("../themes/enterprise").then((m) => m.default),
};
```

`ThemeProvider` holds `themeId` in state. When `setThemeId` is called, it triggers a `useEffect` that fetches the new chunk and calls `setTheme`. The entire component tree re-renders with the new visuals — without any reload and without any recompile.

```tsx
// src/engine/ThemeContext.tsx (simplified)
export const ThemeProvider = ({ themeId: initialThemeId, children }) => {
	const [themeId, setThemeId] = useState(initialThemeId);
	const [theme, setTheme] = useState<Theme | undefined>(undefined);

	useEffect(() => {
		themeRegistry[themeId]?.().then(setTheme);
	}, [themeId]);

	return (
		<ThemeSwitcherContext.Provider value={setThemeId}>
			<ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
		</ThemeSwitcherContext.Provider>
	);
};
```

The initial theme ID is resolved at boot from `window.__APP_CONFIG__`, a `?theme=` URL parameter, or falls back to `"default"`. No code changes are needed to deploy a different theme for different customers.

---

## The Page Config — Data-Driven Rendering

Beyond theming, the entire page structure can be described as a JSON tree — no JSX required.

```ts
// src/engine/schema.ts
export type ComponentNode = {
	id: string;
	type: string; // key in componentRegistry, e.g. "Counter.Provider"
	props?: Record<string, unknown>;
	children?: ComponentNode[];
};
```

A `DynamicRenderer` walks this tree recursively:

```tsx
// src/components/DynamicRenderer.tsx (simplified)
export const DynamicRenderer = ({ node }: { node: ComponentNode }) => {
	const Component = componentRegistry[node.type];

	if (!node.children?.length) {
		return <Component {...(node.props ?? {})} />;
	}

	return (
		<Component {...(node.props ?? {})}>
			{node.children.map((child) => (
				<DynamicRenderer key={child.id} node={child} />
			))}
		</Component>
	);
};
```

The `componentRegistry` is the bridge between string type names and real React components:

```ts
// src/components/componentRegistry.tsx
export const componentRegistry = {
	"Layout.Shell": Layout.Shell,
	"Counter.Provider": Counter.Provider,
	"Counter.Increment": Counter.Increment,
	"ProductCard.Root": ProductCard.Root,
	// ...
};
```

A config like this:

```json
{
	"root": {
		"id": "shell",
		"type": "Layout.Shell",
		"children": [
			{
				"id": "counter",
				"type": "Counter.Provider",
				"props": { "defaultValue": 0 },
				"children": [
					{ "id": "inc", "type": "Counter.Increment" },
					{ "id": "dec", "type": "Counter.Decrement" },
					{ "id": "val", "type": "Counter.Value" }
				]
			}
		]
	}
}
```

Produces the exact same output as:

```tsx
<Layout.Shell>
	<Counter.Provider defaultValue={0}>
		<Counter.Increment />
		<Counter.Decrement />
		<Counter.Value />
	</Counter.Provider>
</Layout.Shell>
```

The key difference: the JSON version can come from a database, a CMS, or be modified at runtime by a user with no React knowledge.

---

## End-User Editing

Two editing modes coexist on the end-user route (`/enduser`):

**1. Raw JSON editor (`PageEditor`):** A textarea overlay that validates and applies config edits directly. Good for power users or developers.

**2. Natural language AI editor (`AiChat`):** The user types in plain English. The current config + a description of available components is sent to Gemini via the Vercel AI SDK. The model returns a new valid `PageConfig` JSON, which is immediately applied and persisted to `localStorage`.

```ts
// src/engine/ai.ts (simplified)
export const generatePageConfig = async (
	userPrompt: string,
	currentConfig: PageConfig,
	availableComponents: string[],
): Promise<PageConfig> => {
	const { text } = await generateText({
		model: google("gemini-2.0-flash"),
		system: buildSystemPrompt(availableComponents), // explains the schema + rules
		prompt: `Current config:\n${JSON.stringify(currentConfig, null, 2)}\n\nUser request: ${userPrompt}`,
	});
	return JSON.parse(stripCodeFences(text)) as PageConfig;
};
```

The system prompt tells the model which components exist, what props they accept, and what nesting rules apply (e.g., `Counter.*` must live inside `Counter.Provider`). The model never sees React source code — it only sees the component contract.

---

## How It All Fits Together

```
                ┌──────────────────────────────┐
                │           main.tsx            │
                │   React Router: / /enduser    │
                └──────┬──────────────┬─────────┘
                       │              │
           ┌───────────▼──┐     ┌─────▼───────────────────────┐
           │   App.tsx     │     │       App.enduser.tsx        │
           │  Static JSX   │     │  DynamicRenderer + AI chat  │
           └───────────────┘     └──────────────┬──────────────┘
                                                │
                                  ┌─────────────▼───────────────┐
                                  │        ThemeProvider         │
                                  │  loads theme chunk on mount  │
                                  │  re-loads on theme change    │
                                  └─────────────┬───────────────┘
                                                │
                        ┌───────────────────────▼───────────────────────┐
                        │               DynamicRenderer                  │
                        │  walks ComponentNode tree recursively          │
                        │  looks up each node.type in componentRegistry  │
                        └──────────────────┬────────────────────────────┘
                                           │
                   ┌───────────────────────▼────────────────────────┐
                   │              Bridge Components                   │
                   │  Counter.Provider / Counter.Increment / etc.    │
                   │  useCounter() for data, useTheme() for visuals  │
                   └───────────┬───────────────────────┬────────────┘
                               │                       │
              ┌────────────────▼──┐         ┌──────────▼────────────────┐
              │  CounterContext    │         │   Theme (active chunk)     │
              │  useState / logic │         │  DefaultButton / Enterprise│
              └───────────────────┘         └───────────────────────────┘
```

---

## Key Design Decisions Summarised

| Decision                                            | Why                                                                                                                                                                     |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bridge pattern instead of render props              | Callers never need to know which visual component is active. The bridge resolves it automatically.                                                                      |
| `Theme` as a TypeScript type, not a class           | Structural typing lets any object that satisfies the shape qualify as a theme. Simple to test, mock, and extend.                                                        |
| Dynamic import per theme                            | Unused themes are zero-cost at runtime. No bundle bloat for consumers who only see the default theme.                                                                   |
| `componentRegistry` as a plain object               | No framework, no DI container. Adding a component is one line. The string keys are the public API for config authors.                                                   |
| Separate `CONFIG_VERSION` constant                  | Prevents stale localStorage configs from silently breaking the app when the default schema changes.                                                                     |
| AI receives the component contract, not source code | The model's output is deterministic and validatable. If the model hallucinates a component name, `DynamicRenderer` catches it with a visible error rather than a crash. |
