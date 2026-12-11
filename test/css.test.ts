import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// The stylesheet must only style the library's own toasts. A bare `.toast` rule would
// also restyle Bootstrap toasts the page builds itself (and the custom properties the
// rules use are only defined on #toastContainer, so they wouldn't resolve there).

/** Every selector in a stylesheet, with at-rule preludes such as `@media (...)` left out. */
function selectors(css: string): string[] {
    const found: string[] = [];
    const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
    for (const match of withoutComments.matchAll(/([^{};]+)\{/g)) {
        const prelude = match[1].trim();
        if (prelude.startsWith("@")) continue;
        found.push(...prelude.split(",").map((s) => s.trim()));
    }
    return found;
}

describe.each(["src/bootstrap-toaster.css", "dist/bootstrap-toaster.css", "dist/bootstrap-toaster.min.css"])(
    "%s",
    (file) => {
        const css = readFileSync(resolve(import.meta.dirname, "..", file), "utf8");

        it("limits every rule to #toastContainer", () => {
            const all = selectors(css);
            expect(all.length).toBeGreaterThan(5);
            expect(all.filter((s) => !s.startsWith("#toastContainer"))).toEqual([]);
        });

        it("still has the dark-mode rules", () => {
            expect(css).toMatch(/prefers-color-scheme:\s*dark/);
            expect(selectors(css)).toContain("#toastContainer .toast");
        });
    },
);
