import type { ShellProps } from "../../../engine/types";

// Default: centered single-column with a simple top bar and footer.
export const DefaultShell = ({ children }: ShellProps) => (
	<div className="default-shell">
		<header className="default-shell__header">
			<span className="default-shell__brand">My Shop</span>
		</header>
		<main className="default-shell__main">{children}</main>
		<footer className="default-shell__footer">© 2026 My Shop</footer>
	</div>
);
