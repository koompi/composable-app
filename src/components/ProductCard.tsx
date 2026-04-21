import type { ProductCardProps } from "../engine/types";
import { useTheme } from "../engine/ThemeContext";

const Root = (props: ProductCardProps) => {
	const {
		ProductCard: { Root: RootUI },
	} = useTheme();
	return <RootUI {...props} />;
};

export const ProductCard = { Root };
