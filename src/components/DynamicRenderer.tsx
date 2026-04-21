import { Fragment } from "react";
import { componentRegistry } from "./componentRegistry";
import type { ComponentNode } from "../engine/schema";

// Renders a node tree of arbitrary depth.
// Each node resolves its type from the registry, renders its own props,
// then recurses into its children — which may themselves have children.
export const DynamicRenderer = ({ node }: { node: ComponentNode }) => {
	// "fragment" is a built-in escape hatch for grouping without a wrapper element.
	if (node.type === "fragment") {
		return (
			<Fragment>
				{node.children?.map((child) => (
					<DynamicRenderer key={child.id} node={child} />
				))}
			</Fragment>
		);
	}

	const Component = componentRegistry[node.type];

	if (!Component) {
		return (
			<div style={{ color: "red", fontSize: 12 }}>
				Unknown component: <code>{node.type}</code>
			</div>
		);
	}

	// No children in the schema node → don't pass a children prop at all.
	// Passing children={undefined} explicitly can break components that
	// forward children down (e.g. context providers checking children truthiness).
	if (!node.children?.length) {
		return <Component {...(node.props ?? {})} />;
	}

	return (
		<Component {...(node.props ?? {})}>
			{node.children.map((child) => (
				<DynamicRenderer key={child.id} node={child} />
			))}
		</Component>
	);
};
