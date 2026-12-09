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

it("hides a toast with no timeout and no close button from code, with real Bootstrap", () => {
    const { Toast } = window as unknown as { Toast: { create(o: object): { hide(): void } } };
    const handle = Toast.create({ title: "Saving", message: "Please wait", dismissible: false });

    vi.advanceTimersByTime(60_000);
    expect(document.querySelector("#toastContainer .toast")).not.toBeNull();

    handle.hide();
    vi.advanceTimersByTime(1000);
    expect(document.querySelector("#toastContainer .toast")).toBeNull();
});

it("survives hide() being called twice during the fade, with real Bootstrap", () => {
    type Handle = { hide(): void };
    const { Toast } = window as unknown as {
        Toast: { create(o: object): Handle; setMaxCount(n: number): void };
    };
    const errors: unknown[] = [];
    window.addEventListener("error", (e) => errors.push(e.error));
    Toast.setMaxCount(1);
    const first = Toast.create({ title: "First", message: "" });
    Toast.create({ title: "Second", message: "" });
    vi.advanceTimersByTime(1000);

    first.hide();
    first.hide();
    vi.advanceTimersByTime(1000);

    const titles = () =>
        Array.from(document.querySelectorAll("#toastContainer .toast-title")).map((el) => el.textContent);
    expect(errors).toEqual([]);
    expect(titles()).toEqual(["Second"]);

    // The count must still be right: with a limit of 1, a third toast waits in the queue.
    Toast.create({ title: "Third", message: "" });
    expect(titles()).toEqual(["Second"]);
});

it("survives the close button being clicked twice during the fade, with real Bootstrap", () => {
    const { Toast } = window as unknown as { Toast: { create(o: object): void; setMaxCount(n: number): void } };
    const errors: unknown[] = [];
    window.addEventListener("error", (e) => errors.push(e.error));
    Toast.setMaxCount(1);
    Toast.create({ title: "First", message: "" });
    Toast.create({ title: "Second", message: "" });
    vi.advanceTimersByTime(1000);

    const close = document.querySelector<HTMLElement>("#toastContainer .btn-close")!;
    close.click();
    close.click();
    vi.advanceTimersByTime(1000);

    const titles = Array.from(document.querySelectorAll("#toastContainer .toast-title")).map((el) => el.textContent);
    expect(errors).toEqual([]);
    expect(titles).toEqual(["Second"]);
});
