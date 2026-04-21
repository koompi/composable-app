import type { ProductCardProps } from "../../../engine/types";

export const DefaultProductCard = ({
	name,
	price,
	image,
}: ProductCardProps) => (
	<div className="product-card">
		{image && <img className="product-card__image" src={image} alt={name} />}
		<div className="product-card__body">
			<h3 className="product-card__name">{name}</h3>
			<span className="product-card__price">${price.toFixed(2)}</span>
		</div>
	</div>
);
