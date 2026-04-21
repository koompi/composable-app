/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from "react";
import { useTheme } from "../engine/ThemeContext";

// ─── Data layer ──────────────────────────────────────────────────────────────
// Pure state — no JSX, no styling concerns.

type CounterCtx = {
	value: number;
	increment: () => void;
	decrement: () => void;
};

const CounterContext = createContext<CounterCtx | undefined>(undefined);

const CounterProvider = ({
	children,
	defaultValue = 0,
}: {
	children: ReactNode;
	defaultValue?: number;
}) => {
	const [value, setValue] = useState(defaultValue);

	const increment = () => setValue((prev) => prev + 1);
	const decrement = () => setValue((prev) => prev - 1);

	return (
		<CounterContext.Provider value={{ value, increment, decrement }}>
			{children}
		</CounterContext.Provider>
	);
};

const useCounter = (): CounterCtx => {
	const ctx = useContext(CounterContext);
	if (!ctx) throw new Error("useCounter must be used inside Counter.Provider");
	return ctx;
};

// ─── Bridge layer ─────────────────────────────────────────────────────────────
// Resolves the active theme's components and injects data-layer props into them.
// The public API (Counter.X) never changes regardless of which theme is active.

const Value = () => {
	const { value } = useCounter();
	const {
		Counter: { Value: ValueUI },
	} = useTheme();
	return <ValueUI value={value} />;
};

const Increment = ({ children }: { children?: ReactNode }) => {
	const { increment, value } = useCounter();
	const {
		Counter: { Button: ButtonUI },
	} = useTheme();
	return (
		<ButtonUI onClick={increment} value={value}>
			{children}
		</ButtonUI>
	);
};

const Decrement = ({ children }: { children?: ReactNode }) => {
	const { decrement, value } = useCounter();
	const {
		Counter: { Button: ButtonUI },
	} = useTheme();
	return (
		<ButtonUI onClick={decrement} value={value}>
			{children}
		</ButtonUI>
	);
};

export const Counter = {
	Provider: CounterProvider,
	Value,
	Increment,
	Decrement,
};
