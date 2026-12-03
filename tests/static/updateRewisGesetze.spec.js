import { readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";
import { main } from "../../src/static/updateRewisGesetze.mjs";

test("keeps the existing dataset when Rewis rejects the federal-laws request", async () => {
	const outputFile = new URL("../../src/static/rewisGesetze.ts", import.meta.url);
	const originalContent = readFileSync(outputFile, "utf8");
	const originalFetch = globalThis.fetch;
	const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
	globalThis.fetch = async () => new Response(null, { status: 403, statusText: "Forbidden" });

	try {
		await main();
		expect(warning).toHaveBeenCalledWith(expect.stringContaining("HTTP 403"));
	} finally {
		globalThis.fetch = originalFetch;
		warning.mockRestore();
	}

	expect(readFileSync(outputFile, "utf8")).toBe(originalContent);
});
