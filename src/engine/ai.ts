import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import type { PageConfig } from "./schema";

const google = createGoogleGenerativeAI({
	apiKey: import.meta.env.VITE_GOOGLE_API_KEY,
});

const buildSystemPrompt = (availableComponents: string[]) =>
	`
You are a UI configuration assistant for a composable React application.
You modify a JSON page-config tree based on the user's natural language request.

Available component types:
${availableComponents.map((c) => `  - "${c}"`).join("\n")}

Component rules:
- "Layout.Shell"     : Must be the root. Accepts children.
- "Section"          : Generic <section> wrapper. Props: className. Accepts children.
- "Box"              : Generic <div> wrapper. Props: className. Accepts children.
- "fragment"         : Groups children with no DOM wrapper.
- "Counter.Provider" : Provides counter state. Props: defaultValue (number). Must wrap Counter.* children.
- "Counter.Increment": Increment button. Must be inside Counter.Provider.
- "Counter.Decrement": Decrement button. Must be inside Counter.Provider.
- "Counter.Value"    : Displays the count. Must be inside Counter.Provider.
- "ProductCard.Root" : Product card. Props: id (string), name (string), price (number), image? (string URL).

PageConfig schema:
{
  "root": {
    "id": "<unique string>",
    "type": "<component type>",
    "props": { ... },      // optional
    "children": [ ... ]    // optional
  }
}

Rules:
- Every node MUST have a unique "id".
- Preserve existing node ids when the node is unchanged.
- Return ONLY the raw JSON — no markdown, no explanation, no code fences.
`.trim();

export const generatePageConfig = async (
	userPrompt: string,
	currentConfig: PageConfig,
	availableComponents: string[],
): Promise<PageConfig> => {
	const { text } = await generateText({
		model: google("gemini-3.1-flash-lite-preview"),
		system: buildSystemPrompt(availableComponents),
		prompt: `Current config:\n${JSON.stringify(currentConfig, null, 2)}\n\nUser request: ${userPrompt}`,
	});

	// Strip accidental markdown code fences the model may include despite instructions
	const stripped = text
		.trim()
		.replace(/^```(?:json)?\s*/i, "")
		.replace(/\s*```$/, "")
		.trim();

	return JSON.parse(stripped) as PageConfig;
};
