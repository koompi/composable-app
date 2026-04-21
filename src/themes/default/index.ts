import type { Theme } from "../../engine/types";
import { DefaultShell } from "./layout/Shell";
import { DefaultCounterButton } from "./counter/Button";
import { DefaultCounterValue } from "./counter/Value";
import { DefaultProductCard } from "./product-card/Root";

const defaultTheme: Theme = {
	Layout: {
		Shell: DefaultShell,
	},
	Counter: {
		Button: DefaultCounterButton,
		Value: DefaultCounterValue,
	},
	ProductCard: {
		Root: DefaultProductCard,
	},
};

export default defaultTheme;
