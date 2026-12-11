import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The entry points around the shared core, each checked once (not per target).

const shown = vi.hoisted(() => [] as HTMLElement[]);

vi.mock("bootstrap", () => ({
    Toast: class {
        constructor(private element: HTMLElement) {}
        show() {
            shown.push(this.element);
        }
        hide() {}
    },
}));

beforeEach(() => {
    document.body.innerHTML = "";
    shown.length = 0;
    delete (window as unknown as Record<string, unknown>).bootstrap;
    vi.resetModules();
});

describe("ES module entry (src/index.ts)", () => {
    it("exports the public API", async () => {
        const mod = await import("../src/index");
        expect(Object.keys(mod).sort()).toEqual(
            ["TOAST_PLACEMENT", "TOAST_STATUS", "TOAST_THEME", "TOAST_TIMERS", "Toast"],
        );
    });

    it("shows toasts with the Toast plugin imported from the bootstrap package", async () => {
        const { Toast } = await import("../src/index");
        Toast.create({ title: "Hi", message: "" });
        expect(shown).toHaveLength(1);
        expect(shown[0].querySelector(".toast-title")!.textContent).toBe("Hi");
    });
});

describe("script-tag bundle (dist/bootstrap-toaster.js)", () => {
    const bundle = readFileSync(resolve(import.meta.dirname, "../dist/bootstrap-toaster.js"), "utf8");
    const minified = readFileSync(resolve(import.meta.dirname, "../dist/bootstrap-toaster.min.js"), "utf8");

    it.each([
        ["bootstrap-toaster.js", bundle],
        ["bootstrap-toaster.min.js", minified],
    ])("%s sets the same globals as before", (_name, source) => {
        new Function(source)();
        const w = window as unknown as Record<string, unknown>;
        for (const name of ["Toast", "TOAST_STATUS", "TOAST_PLACEMENT", "TOAST_THEME", "TOAST_TIMERS"]) {
            expect(w[name], name).toBeDefined();
        }
        expect((w.TOAST_STATUS as Record<string, number>).DANGER).toBe(2);
    });

    it("looks up window.bootstrap when a toast is shown, so Bootstrap can load after it", () => {
        new Function(bundle)();
        const started: HTMLElement[] = [];
        (window as unknown as { bootstrap: unknown }).bootstrap = {
            Toast: class {
                constructor(el: HTMLElement) {
                    started.push(el);
                }
                show() {}
                hide() {}
            },
        };
        (window as unknown as { Toast: { create(o: object): void } }).Toast.create({ title: "Hi", message: "" });
        expect(started).toHaveLength(1);
    });

    it.each([
        ["bootstrap-toaster.js", bundle],
        ["bootstrap-toaster.min.js", minified],
    ])("%s loads without touching the document", (_name, source) => {
        // A context with a window but no document: loading must not reach for the DOM.
        const context: Record<string, unknown> = {};
        context.window = context;
        expect(() => runInNewContext(source, context)).not.toThrow();
        expect(context.Toast).toBeDefined();
    });

    it.each(["bootstrap-toaster.js", "bootstrap-toaster.min.js", "bootstrap-toaster.css", "bootstrap-toaster.min.css"])(
        "dist/%s keeps the copyright notice",
        (file) => {
            const source = readFileSync(resolve(import.meta.dirname, "../dist", file), "utf8");
            expect(source).toContain("Copyright (c) 2021 Peyton Gasink");
        },
    );
});
