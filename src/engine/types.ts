import type { ComponentType, ReactNode } from "react";

// ─── Layout slots ─────────────────────────────────────────────────────────────
// The theme owns the entire page chrome. Switching themes can completely
// overhaul the layout (top-bar vs sidebar, single-column vs split, etc.)
export type ShellProps = { children: ReactNode };

// ─── Counter slots ────────────────────────────────────────────────────────────
export type CounterButtonProps = {
	onClick: () => void;
	value: number;
	children?: ReactNode;
};

export type CounterValueProps = {
	value: number;
};

// ─── ProductCard slots ────────────────────────────────────────────────────────
// A full compound component, not just a style tweak.
// Enterprise might show SKU, bulk-pricing, approval buttons — completely
// different from the consumer card — without touching the data layer.
export type ProductCardProps = {
	id: string;
	name: string;
	price: number;
	image?: string;
};

// ─── Theme shape ──────────────────────────────────────────────────────────────
// Adding a new domain (e.g. Cart, Checkout) = add a key here + create
// theme files. Nothing in the bridge or engine changes.
export type Theme = {
	Layout: {
		Shell: ComponentType<ShellProps>;
	};
	Counter: {
		Button: ComponentType<CounterButtonProps>;
		Value: ComponentType<CounterValueProps>;
	};
	ProductCard: {
		Root: ComponentType<ProductCardProps>;
	};
};
