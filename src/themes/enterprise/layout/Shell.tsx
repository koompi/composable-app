import type { ShellProps } from "../../../engine/types";

// Enterprise: sidebar navigation + top bar — completely different structure
// from the default theme. Same children content, entirely different layout.
export const EnterpriseShell = ({ children }: ShellProps) => (
	<div className="ent-shell">
		<aside className="ent-shell__sidebar">
			<div className="ent-shell__logo">ENT</div>
			<nav className="ent-shell__nav">
				<a href="#">Dashboard</a>
				<a href="#">Products</a>
				<a href="#">Orders</a>
				<a href="#">Settings</a>
			</nav>
		</aside>
		<div className="ent-shell__body">
			<header className="ent-shell__topbar">
				<span>Enterprise Portal</span>
			</header>
			<main className="ent-shell__main">{children}</main>
		</div>
	</div>
);
