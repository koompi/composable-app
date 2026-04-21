import type { CounterButtonProps } from "../../../engine/types";

export const DefaultCounterButton = ({
	onClick,
	value,
	children,
}: CounterButtonProps) => (
	<button className="counter" onClick={onClick}>
		{children ?? `Count is ${value}`}
	</button>
);
