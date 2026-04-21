import { useState } from "react";
import { CONFIG_VERSION, defaultPageConfig, type PageConfig } from "./schema";

const STORAGE_KEY = "page-config";
const VERSION_KEY = "page-config-version";

const load = (): PageConfig => {
	try {
		const storedVersion = Number(localStorage.getItem(VERSION_KEY));
		if (storedVersion !== CONFIG_VERSION) {
			// Stale config — wipe and use the new default.
			localStorage.removeItem(STORAGE_KEY);
			localStorage.setItem(VERSION_KEY, String(CONFIG_VERSION));
			return defaultPageConfig;
		}
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw) return JSON.parse(raw) as PageConfig;
	} catch {
		// corrupt storage — fall through to default
	}
	return defaultPageConfig;
};

const save = (config: PageConfig) => {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(config, null, 2));
	localStorage.setItem(VERSION_KEY, String(CONFIG_VERSION));
};

export const usePageConfig = () => {
	const [config, setConfig] = useState<PageConfig>(load);

	const update = (next: PageConfig) => {
		save(next);
		setConfig(next);
	};

	const reset = () => {
		localStorage.removeItem(STORAGE_KEY);
		setConfig(defaultPageConfig);
	};

	return { config, update, reset };
};
