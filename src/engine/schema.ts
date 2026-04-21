// A ComponentNode is one node in the page config tree.
// It maps directly to a registered bridge component.
export type ComponentNode = {
	id: string;
	type: string; // key in componentRegistry, e.g. "ProductCard.Root"
	props?: Record<string, unknown>;
	children?: ComponentNode[];
};

// Bump this whenever the default config shape changes.
// usePageConfig will discard any stored config that was saved under an older version.
export const CONFIG_VERSION = 2;

export type PageConfig = {
	root: ComponentNode;
};

export const defaultPageConfig: PageConfig = {
	root: {
		id: "root-shell",
		type: "Layout.Shell",
		children: [
			// ── Counter section ──────────────────────────────────────────────
			// Counter.Provider wraps its children so they share the same state.
			// Increment and Decrement are siblings inside it.
			{
				id: "counter-section",
				type: "Section",
				props: { className: "counter-section" },
				children: [
					{
						id: "counter-provider",
						type: "Counter.Provider",
						props: { defaultValue: 0 },
						children: [
							{ id: "counter-inc", type: "Counter.Increment" },
							{ id: "counter-dec", type: "Counter.Decrement" },
							{ id: "counter-val", type: "Counter.Value" },
						],
					},
				],
			},
			// ── Product grid section ─────────────────────────────────────────
			// Box wraps the cards; each card is a leaf with no children.
			{
				id: "products-section",
				type: "Section",
				children: [
					{
						id: "products-grid",
						type: "Box",
						props: { className: "products-grid" },
						children: [
							{
								id: "product-keyboard",
								type: "ProductCard.Root",
								props: {
									id: "KB-001",
									name: "Mechanical Keyboard",
									price: 149,
								},
							},
							{
								id: "product-mouse",
								type: "ProductCard.Root",
								props: { id: "MS-002", name: "Wireless Mouse", price: 59.99 },
							},
							{
								id: "product-monitor",
								type: "ProductCard.Root",
								props: { id: "MN-003", name: "4K Monitor", price: 399 },
							},
						],
					},
				],
			},
		],
	},
};
