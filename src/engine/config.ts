// Runtime configuration injected by the server before the app bundle loads.
// In production, the server renders index.html and injects:
//
//   <script>window.__APP_CONFIG__ = { themeId: "enterprise" }</script>
//
// In development, use the `?theme=` URL param for easy switching:
//   http://localhost:5173/?theme=enterprise

declare global {
	interface Window {
		__APP_CONFIG__?: {
			themeId?: string;
		};
	}
}

export const getRuntimeThemeId = (): string =>
	window.__APP_CONFIG__?.themeId ??
	new URLSearchParams(window.location.search).get("theme") ??
	"default";
