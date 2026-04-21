import defaultTheme from "../default";
import { EnterpriseShell } from "./layout/Shell";
import { EnterpriseCounterButton } from "./counter/Button";
import { EnterpiseCounterValue } from "./counter/Value";
import { EnterpriseProductCard } from "./product-card/Root";

// Full theme: spreads the default and replaces only what differs.
const enterpriseTheme = {
	...defaultTheme,
	Layout: {
		...defaultTheme.Layout,
		Shell: EnterpriseShell,
	},
	Counter: {
		...defaultTheme.Counter,
		Button: EnterpriseCounterButton,
		Value: EnterpiseCounterValue,
	},
	ProductCard: {
		...defaultTheme.ProductCard,
		Root: EnterpriseProductCard,
	},
};

export default enterpriseTheme;
