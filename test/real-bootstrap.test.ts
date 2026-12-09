import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// One end-to-end check with the real Bootstrap 5 bundle instead of the stub, loaded the
// way the demo page loads it: Bootstrap's script, then the toaster's script tag build.

const read = (path: string) => readFileSync(resolve(import.meta.dirname, "..", path), "utf8");

beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = "";
    new Function(read("node_modules/bootstrap/dist/js/bootstrap.bundle.js")).call(window);
    new Function(read("dist/bootstrap-toaster.js"))();
});

afterEach(() => {
    vi.useRealTimers();
});

it("shows a toast with real Bootstrap and removes it after its timeout", () => {
    const { Toast } = window as unknown as { Toast: { create(o: object): void } };
    Toast.create({ title: "Real", message: "Bootstrap", timeout: 2000 });

    const toast = document.querySelector<HTMLElement>("#toastContainer .toast")!;
    vi.advanceTimersByTime(1000);
    expect(toast.classList).toContain("show");

    vi.advanceTimersByTime(5000);
    expect(document.querySelector("#toastContainer .toast")).toBeNull();
});
