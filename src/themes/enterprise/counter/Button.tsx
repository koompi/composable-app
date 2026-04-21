import type { CounterButtonProps } from "../../../engine/types";

export const EnterpriseCounterButton = ({
	onClick,
	value,
	children,
}: CounterButtonProps) => (
	<button className="enterprise-counter" onClick={onClick}>
		<span className="enterprise-counter__label">{children ?? "Qty"}</span>
		<span className="enterprise-counter__value">{value}</span>
	</button>
);
