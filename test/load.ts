import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { vi } from "vitest";
import type * as ToasterModule from "../src/toaster";

/**
 * Loads a fresh copy of the library into the current test DOM and returns its API.
 *
 * Every test suite runs once per target (see vitest.config.mts):
 * - "src":        the TypeScript source, imported as a module.
 * - "bundle":     dist/bootstrap-toaster.js, the script-tag build, run as a script
 *               so it sets its globals on window.
 * - "bundle-min": dist/bootstrap-toaster.min.js, the same build minified: the file
 *               jsDelivr and unpkg serve by default.
 *
 * Loading afresh for each test gives every test a new container, template and
 * Toast class, so counts, queues and theme styles never leak between tests.
 */
export type Toaster = Pick<
    typeof ToasterModule,
    "Toast" | "TOAST_STATUS" | "TOAST_PLACEMENT" | "TOAST_THEME" | "TOAST_TIMERS"
>;

const TARGET = process.env.TOASTER_TARGET ?? "src";

export async function loadToaster(options: { withoutBody?: boolean } = {}): Promise<Toaster> {
    // A test may have removed <body> to load the library the way a script in <head> runs.
    if (!document.body) document.documentElement.appendChild(document.createElement("body"));
    document.body.innerHTML = "";
    if (options.withoutBody) document.body.remove();
    installBootstrapStub();

    if (TARGET === "bundle" || TARGET === "bundle-min") {
        new Function(bundleSource())();
        const { Toast, TOAST_STATUS, TOAST_PLACEMENT, TOAST_THEME, TOAST_TIMERS } = window as unknown as Toaster;
        return { Toast, TOAST_STATUS, TOAST_PLACEMENT, TOAST_THEME, TOAST_TIMERS };
    }

    vi.resetModules();
    return await import("../src/toaster");
}

let cachedBundle: string | undefined;
function bundleSource(): string {
    // Built with node:path, not new URL(): happy-dom replaces the global URL class.
    // `npm test` builds dist/ first (pretest), so this is never stale.
    const file = TARGET === "bundle-min" ? "bootstrap-toaster.min.js" : "bootstrap-toaster.js";
    cachedBundle ??= readFileSync(resolve(import.meta.dirname, "../dist", file), "utf8");
    return cachedBundle;
}

/** How many times the library asked Bootstrap to hide a toast, since the last load. */
export let bootstrapHideCalls = 0;

/**
 * Minimal stand-in for Bootstrap 5's Toast plugin on window.bootstrap. The library
 * calls `new bootstrap.Toast(el).show()`, then waits for `hidden.bs.toast`, which
 * tests fire themselves with {@link hide} so they don't depend on CSS transitions.
 * `hide()` (used by the handle create() returns) fires that event straight away.
 */
function installBootstrapStub(): void {
    bootstrapHideCalls = 0;
    (window as unknown as { bootstrap: unknown }).bootstrap = {
        Toast: class {
            constructor(public element: HTMLElement) {}
            show(): void {}
            hide(): void {
                bootstrapHideCalls++;
                hide(this.element);
            }
        },
    };
}

/** Simulates Bootstrap finishing hiding a toast. */
export function hide(toastEl: Element): void {
    toastEl.dispatchEvent(new Event("hidden.bs.toast"));
}

/** The toast container the library inserted on first use. */
export function container(): HTMLElement {
    return document.getElementById("toastContainer")!;
}

/** Toasts currently rendered on the page, oldest first. */
export function renderedToasts(): HTMLElement[] {
    return Array.from(container().querySelectorAll<HTMLElement>(".toast"));
}
