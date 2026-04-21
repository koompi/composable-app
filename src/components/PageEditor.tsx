import { useState } from "react";
import { componentRegistry } from "./componentRegistry";
import type { PageConfig } from "../engine/schema";

type Props = {
	config: PageConfig;
	onSave: (next: PageConfig) => void;
	onReset: () => void;
};

export const PageEditor = ({ config, onSave, onReset }: Props) => {
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState("");
	const [error, setError] = useState<string | null>(null);

	const handleOpen = () => {
		setDraft(JSON.stringify(config, null, 2));
		setError(null);
		setOpen(true);
	};

	const handleSave = () => {
		try {
			const parsed = JSON.parse(draft) as PageConfig;
			onSave(parsed);
			setOpen(false);
		} catch (e) {
			setError((e as Error).message);
		}
	};

	return (
		<>
			<div className="page-editor-bar">
				<button onClick={handleOpen}>Edit Page</button>
				<button onClick={onReset}>Reset</button>
				<span className="page-editor-bar__hint">
					Available:{" "}
					{Object.keys(componentRegistry)
						.map((k) => <code key={k}>{k}</code>)
						.reduce<React.ReactNode[]>(
							(a, el, i) => (i === 0 ? [el] : [...a, ", ", el]),
							[],
						)}
				</span>
			</div>

			{open && (
				<div className="page-editor-overlay">
					<div className="page-editor-panel">
						<h2>Page Config</h2>
						<textarea
							className="page-editor-textarea"
							value={draft}
							onChange={(e) => {
								setDraft(e.target.value);
								setError(null);
							}}
							spellCheck={false}
						/>
						{error && <p className="page-editor-error">{error}</p>}
						<div className="page-editor-actions">
							<button onClick={handleSave}>Apply</button>
							<button onClick={() => setOpen(false)}>Cancel</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
};
