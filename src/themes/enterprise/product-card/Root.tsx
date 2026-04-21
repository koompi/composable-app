import type { ProductCardProps } from "../../../engine/types";

// Enterprise card: SKU row, structured data layout, approval-oriented UX.
// Completely different from the consumer card — different DOM, different intent.
export const EnterpriseProductCard = ({
	id,
	name,
	price,
	image,
}: ProductCardProps) => (
	<div className="ent-product-card">
		{image && (
			<div className="ent-product-card__media">
				<img src={image} alt={name} />
			</div>
		)}
		<div className="ent-product-card__details">
			<span className="ent-product-card__sku">SKU: {id}</span>
			<h4 className="ent-product-card__name">{name}</h4>
			<div className="ent-product-card__pricing">
				<span className="ent-product-card__label">Unit Price</span>
				<span className="ent-product-card__price">${price.toFixed(2)}</span>
			</div>
		</div>
	</div>
);
