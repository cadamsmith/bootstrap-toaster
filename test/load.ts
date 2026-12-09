/// <reference path="../js/bootstrap-toaster.d.ts" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Loads the shipped library into the current test DOM and returns its globals.
 *
 * The library is a plain script with no exports: it appends its container to
 * document.body as soon as it runs and keeps all state on the static Toast class.
 * Running it afresh for each test gives every test a new container, template and
 * Toast class, so counts, queues and theme styles never leak between tests.
 *
 * When the library becomes an ES module, this is the only file that should need
 * to change: replace the eval with an import (and a reset, if state stays static).
 */
// Built with node:path, not new URL(): happy-dom replaces the global URL class.
const SOURCE_PATH = resolve(import.meta.dirname, "../js/bootstrap-toaster.js");
const SOURCE = readFileSync(SOURCE_PATH, "utf8");

export interface Toaster {
    Toast: typeof Toast;
    TOAST_STATUS: typeof TOAST_STATUS;
    TOAST_PLACEMENT: typeof TOAST_PLACEMENT;
    TOAST_THEME: typeof TOAST_THEME;
    TOAST_TIMERS: typeof TOAST_TIMERS;
}

export function loadToaster(): Toaster {
    document.body.innerHTML = "";
    installBootstrapStub();
    return new Function(
        `${SOURCE}\nreturn { Toast, TOAST_STATUS, TOAST_PLACEMENT, TOAST_THEME, TOAST_TIMERS };`,
    )() as Toaster;
}

/**
 * Minimal stand-in for Bootstrap 5's Toast plugin. The library only calls
 * `new bootstrap.Toast(el).show()`, then waits for `hidden.bs.toast`, which tests
 * fire themselves with {@link hide} so they don't depend on CSS transitions.
 */
function installBootstrapStub(): void {
    (window as any).bootstrap = {
        Toast: class {
            constructor(public element: HTMLElement) {}
            show(): void {}
        },
    };
}

/** Simulates Bootstrap finishing hiding a toast. */
export function hide(toastEl: Element): void {
    toastEl.dispatchEvent(new Event("hidden.bs.toast"));
}

/** The toast container the library inserted on load. */
export function container(): HTMLElement {
    return document.getElementById("toastContainer")!;
}

/** Toasts currently rendered on the page, oldest first. */
export function renderedToasts(): HTMLElement[] {
    return Array.from(container().querySelectorAll<HTMLElement>(".toast"));
}
