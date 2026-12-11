import { beforeEach, describe, expect, it } from "vitest";
import { container, loadToaster, renderedToasts, type Toaster } from "./load";

let t: Toaster;

beforeEach(async () => {
    t = await loadToaster();
});

// The pre-v5 API, kept for backwards compatibility. These check that each old
// call still maps onto the new options.
describe("deprecated API", () => {
    it("oldCreate(title, message, status, timeout) creates the same toast as create()", () => {
        t.Toast.oldCreate("Title", "Body", t.TOAST_STATUS.WARNING, 3000);
        const toast = renderedToasts()[0];
        expect(toast.querySelector(".toast-title")!.textContent).toBe("Title");
        expect(toast.querySelector(".toast-body")!.textContent).toBe("Body");
        expect(toast.querySelector(".status-icon")!.classList).toContain("bi-exclamation-circle-fill");
        expect(toast.getAttribute("data-bs-delay")).toBe("3000");
    });

    it("oldConfigure(maxToasts, placement, theme, enableTimers) applies each setting", () => {
        t.Toast.oldConfigure(1, t.TOAST_PLACEMENT.BOTTOM_RIGHT, t.TOAST_THEME.LIGHT, false);
        t.Toast.create({ title: "One", message: "" });
        t.Toast.create({ title: "Two", message: "" });

        expect(container().className).toBe("toast-container position-fixed bottom-0 end-0");
        const toasts = renderedToasts();
        expect(toasts).toHaveLength(1);
        expect(toasts[0].style.backgroundColor).toBe("var(--body-bg-color-light)");
        expect(toasts[0].querySelector(".timer")).toBeNull();
    });

    it("oldConfigure() with no arguments keeps the defaults", () => {
        t.Toast.oldConfigure();
        t.Toast.create({ title: "Hi", message: "" });
        expect(container().className).toBe("toast-container position-fixed top-0 end-0");
        expect(renderedToasts()[0].querySelector(".timer")!.textContent).toBe("just now");
    });

    it("oldConfigure() resets the settings it covers and turns the queue back on, as it always has", () => {
        t.Toast.setTheme(t.TOAST_THEME.DARK);
        t.Toast.setPlacement(t.TOAST_PLACEMENT.BOTTOM_LEFT);
        t.Toast.enableQueue(false);
        t.Toast.oldConfigure(1);
        const first = t.Toast.create({ title: "One", message: "" });
        t.Toast.create({ title: "Two", message: "" });

        expect(container().className).toBe("toast-container position-fixed top-0 end-0");
        expect(renderedToasts()[0].hasAttribute("style")).toBe(false);
        first.hide();
        expect(renderedToasts().map((el) => el.querySelector(".toast-title")!.textContent)).toEqual(["Two"]);
    });

    it.each([
        [true, "just now"],
        [false, undefined],
    ])("oldEnableTimers(%s) maps to elapsed or disabled timers", (enabled, text) => {
        t.Toast.oldEnableTimers(enabled);
        t.Toast.create({ title: "Hi", message: "" });
        expect(renderedToasts()[0].querySelector(".timer")?.textContent).toBe(text);
    });
});
