import type { ReactNode } from "react";
import { useTheme } from "../engine/ThemeContext";

const Shell = ({ children }: { children: ReactNode }) => {
	const {
		Layout: { Shell: ShellUI },
	} = useTheme();
	return <ShellUI>{children}</ShellUI>;
};

export const Layout = { Shell };
