import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, NavLink } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import AppEndUser from "./App.enduser.tsx";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BrowserRouter>
			<nav className="mode-nav">
				<NavLink to="/">Developer</NavLink>
				<NavLink to="/enduser">End User</NavLink>
			</nav>
			<Routes>
				<Route path="/" element={<App />} />
				<Route path="/enduser" element={<AppEndUser />} />
			</Routes>
		</BrowserRouter>
	</StrictMode>,
);
