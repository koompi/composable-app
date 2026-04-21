// The registry is the single source of truth for what components
// are available to the page config. Adding a new component = one line here.
// Keys are the "type" strings used in the JSON config.
import type { ComponentType, ReactNode } from "react";
import { Counter } from "../contexts/Counter";
import { Layout } from "./Layout";
import { ProductCard } from "./ProductCard";

// Generic layout primitives — let users group and structure nodes
// without needing a custom component for every wrapper.
const Box = ({ children, className }: { children?: ReactNode; className?: string }) => (
	<div className={className}>{children}</div>
);
const Section = ({ children, className }: { children?: ReactNode; className?: string }) => (
	<section className={className}>{children}</section>
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const componentRegistry: Record<string, ComponentType<any>> = {
	// Layout
	"Layout.Shell": Layout.Shell,
	// Generic containers
	"Box": Box,
	"Section": Section,
	// Counter domain
	"Counter.Provider": Counter.Provider,
	"Counter.Increment": Counter.Increment,
	"Counter.Decrement": Counter.Decrement,
	"Counter.Value": Counter.Value,
	// Product domain
	"ProductCard.Root": ProductCard.Root,
};
