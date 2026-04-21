import { useRef, useState } from "react";
import { componentRegistry } from "./componentRegistry";
import { generatePageConfig } from "../engine/ai";
import type { PageConfig } from "../engine/schema";

type Message = {
	id: string;
	role: "user" | "assistant";
	content: string;
	error?: boolean;
};

type Props = {
	config: PageConfig;
	onUpdate: (next: PageConfig) => void;
};

export const AiChat = ({ config, onUpdate }: Props) => {
	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [loading, setLoading] = useState(false);
	const bottomRef = useRef<HTMLDivElement>(null);

	const push = (msg: Omit<Message, "id">) => {
		setMessages((prev) => {
			const next = [...prev, { ...msg, id: `${Date.now()}-${prev.length}` }];
			// Scroll to bottom after render
			setTimeout(
				() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }),
				50,
			);
			return next;
		});
	};

	const send = async () => {
		const prompt = input.trim();
		if (!prompt || loading) return;

		push({ role: "user", content: prompt });
		setInput("");
		setLoading(true);

		try {
			const available = Object.keys(componentRegistry);
			const newConfig = await generatePageConfig(prompt, config, available);
			onUpdate(newConfig);
			push({ role: "assistant", content: "Done! Page updated." });
		} catch (e) {
			push({
				role: "assistant",
				content: `Error: ${(e as Error).message}`,
				error: true,
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="ai-chat">
			<div className="ai-chat__header">
				<span>AI Page Editor</span>
				<span className="ai-chat__model">gemini-2.0-flash</span>
			</div>

			<div className="ai-chat__messages">
				{messages.length === 0 && (
					<p className="ai-chat__empty">
						Describe changes in plain English. Try:
						<br />
						<em>"Add a second counter starting at 10"</em>
						<br />
						<em>"Remove the mouse product card"</em>
						<br />
						<em>"Wrap the products in a section with a blue background"</em>
					</p>
				)}
				{messages.map((msg) => (
					<div
						key={msg.id}
						className={[
							"ai-chat__msg",
							`ai-chat__msg--${msg.role}`,
							msg.error ? "ai-chat__msg--error" : "",
						]
							.filter(Boolean)
							.join(" ")}
					>
						{msg.content}
					</div>
				))}
				{loading && (
					<div className="ai-chat__msg ai-chat__msg--assistant ai-chat__msg--loading">
						<span className="ai-chat__dots">
							<span />
							<span />
							<span />
						</span>
					</div>
				)}
				<div ref={bottomRef} />
			</div>

			<div className="ai-chat__input-row">
				<textarea
					className="ai-chat__input"
					rows={2}
					value={input}
					onChange={(e) => setInput(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							send();
						}
					}}
					placeholder="Describe a UI change… (Enter to send, Shift+Enter for newline)"
					disabled={loading}
				/>
				<button
					className="ai-chat__send"
					onClick={send}
					disabled={loading || !input.trim()}
				>
					Send
				</button>
			</div>
		</div>
	);
};
