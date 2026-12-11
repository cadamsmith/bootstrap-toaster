import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { container, loadToaster, renderedToasts, type Toaster } from "./load";
import type { TOAST_PLACEMENT } from "../src/toaster";

let t: Toaster;

beforeEach(async () => {
    t = await loadToaster();
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("on load", () => {
    it("doesn't add anything to the page until it's used", () => {
        expect(document.querySelector("#toastContainer")).toBeNull();
        expect(document.body.children).toHaveLength(0);
    });
});

describe("on first use", () => {
    it("appends a single toast container to the body, top right by default", () => {
        t.Toast.create({ title: "One", message: "" });
        t.Toast.create({ title: "Two", message: "" });
        expect(document.querySelectorAll("#toastContainer")).toHaveLength(1);
        expect(container().parentElement).toBe(document.body);
        expect(container().className).toBe("toast-container position-fixed top-0 end-0");
        expect(container().getAttribute("aria-live")).toBe("polite");
        expect(renderedToasts()).toHaveLength(2);
    });

    it("adds the container when configured, before any toast is shown", () => {
        t.Toast.configure({ placement: t.TOAST_PLACEMENT.BOTTOM_LEFT });
        expect(document.querySelectorAll("#toastContainer")).toHaveLength(1);
        expect(container().className).toBe("toast-container position-fixed bottom-0 start-0");
    });
});

describe("loaded before <body> exists, as a script in <head>", () => {
    beforeEach(async () => {
        t = await loadToaster({ withoutBody: true });
    });

    it("can be configured, and shows toasts once <body> exists", () => {
        expect(document.body).toBeNull();
        t.Toast.setPlacement(t.TOAST_PLACEMENT.BOTTOM_LEFT);
        t.Toast.setTheme(t.TOAST_THEME.DARK);
        t.Toast.setMaxCount(2);

        document.documentElement.appendChild(document.createElement("body"));
        t.Toast.create({ title: "Hi", message: "" });

        expect(container().parentElement).toBe(document.body);
        expect(container().className).toBe("toast-container position-fixed bottom-0 start-0");
        expect(renderedToasts()).toHaveLength(1);
        expect(renderedToasts()[0].style.backgroundColor).toBe("var(--body-bg-color-dark)");
    });
});

describe("setPlacement", () => {
    const cases: [keyof typeof TOAST_PLACEMENT, string][] = [
        ["TOP_LEFT", "top-0 start-0"],
        ["TOP_CENTER", "top-0 start-50 translate-middle-x"],
        ["TOP_RIGHT", "top-0 end-0"],
        ["MIDDLE_LEFT", "top-50 start-0 translate-middle-y"],
        ["MIDDLE_CENTER", "top-50 start-50 translate-middle"],
        ["MIDDLE_RIGHT", "top-50 end-0 translate-middle-y"],
        ["BOTTOM_LEFT", "bottom-0 start-0"],
        ["BOTTOM_CENTER", "bottom-0 start-50 translate-middle-x"],
        ["BOTTOM_RIGHT", "bottom-0 end-0"],
    ];

    it.each(cases)("%s positions the container with %s", (placement, classes) => {
        t.Toast.setPlacement(t.TOAST_PLACEMENT[placement]);
        expect(container().className).toBe(`toast-container position-fixed ${classes}`);
    });

    it("falls back to top right for an unknown value", () => {
        t.Toast.setPlacement(t.TOAST_PLACEMENT.BOTTOM_LEFT);
        t.Toast.setPlacement(99 as TOAST_PLACEMENT);
        expect(container().className).toBe("toast-container position-fixed top-0 end-0");
    });
});

describe("setTheme", () => {
    function styledParts() {
        t.Toast.create({ title: "Hi", message: "There" });
        const toast = renderedToasts()[0];
        return {
            toast,
            header: toast.querySelector<HTMLElement>(".toast-header")!,
            close: toast.querySelector<HTMLElement>(".btn-close")!,
        };
    }

    it("LIGHT applies the light CSS variables", () => {
        t.Toast.setTheme(t.TOAST_THEME.LIGHT);
        const { toast, header, close } = styledParts();
        expect(toast.style.backgroundColor).toBe("var(--body-bg-color-light)");
        expect(toast.style.color).toBe("var(--text-color-light)");
        expect(header.style.backgroundColor).toBe("var(--header-bg-color-light)");
        expect(header.style.color).toBe("var(--header-color-light)");
        expect(close.style.filter).toBe("unset");
    });

    it("DARK applies the dark CSS variables and inverts the close button", () => {
        t.Toast.setTheme(t.TOAST_THEME.DARK);
        const { toast, header, close } = styledParts();
        expect(toast.style.backgroundColor).toBe("var(--body-bg-color-dark)");
        expect(toast.style.color).toBe("var(--text-color-dark)");
        expect(header.style.backgroundColor).toBe("var(--header-bg-color-dark)");
        expect(header.style.color).toBe("var(--header-color-dark)");
        expect(close.style.filter).toBe("invert(1) grayscale(100%) brightness(200%)");
    });

    it("no theme removes the inline styles so the OS preference applies", () => {
        t.Toast.setTheme(t.TOAST_THEME.DARK);
        t.Toast.setTheme();
        const { toast, header, close } = styledParts();
        expect(toast.hasAttribute("style")).toBe(false);
        expect(header.hasAttribute("style")).toBe(false);
        expect(close.hasAttribute("style")).toBe(false);
    });
});

describe("setMaxCount", () => {
    function createMany(n: number) {
        for (let i = 0; i < n; i++) t.Toast.create({ title: `Toast ${i}`, message: "" });
    }

    it("defaults to 4 toasts on the page at once", () => {
        createMany(6);
        expect(renderedToasts()).toHaveLength(4);
    });

    it("changes how many toasts can be on the page at once", () => {
        t.Toast.setMaxCount(2);
        createMany(3);
        expect(renderedToasts()).toHaveLength(2);
    });

    it("rejects 0 with an error and keeps the previous limit", () => {
        const error = vi.spyOn(console, "error").mockImplementation(() => {});
        t.Toast.setMaxCount(2);
        t.Toast.setMaxCount(0);
        expect(error).toHaveBeenCalledOnce();
        createMany(3);
        expect(renderedToasts()).toHaveLength(2);
    });

    it("ignores null without an error", () => {
        const error = vi.spyOn(console, "error").mockImplementation(() => {});
        t.Toast.setMaxCount(null as unknown as number);
        expect(error).not.toHaveBeenCalled();
    });
});

describe("configure", () => {
    it("applies every option at once", () => {
        t.Toast.configure({
            maxToasts: 1,
            placement: t.TOAST_PLACEMENT.BOTTOM_CENTER,
            theme: t.TOAST_THEME.DARK,
            enableTimers: t.TOAST_TIMERS.DISABLED,
            enableQueue: false,
        });
        t.Toast.create({ title: "One", message: "" });
        t.Toast.create({ title: "Two", message: "" });

        expect(container().className).toContain("bottom-0 start-50 translate-middle-x");
        const toasts = renderedToasts();
        expect(toasts).toHaveLength(1);
        expect(toasts[0].style.backgroundColor).toBe("var(--body-bg-color-dark)");
        expect(toasts[0].querySelector(".timer")).toBeNull();
    });

    describe("with options left out", () => {
        it("doesn't log an error when maxToasts is omitted", () => {
            const error = vi.spyOn(console, "error").mockImplementation(() => {});
            t.Toast.configure({ placement: t.TOAST_PLACEMENT.BOTTOM_LEFT });
            expect(error).not.toHaveBeenCalled();
        });

        it("keeps the max count", () => {
            t.Toast.setMaxCount(1);
            t.Toast.configure({ placement: t.TOAST_PLACEMENT.BOTTOM_LEFT });
            t.Toast.create({ title: "One", message: "" });
            t.Toast.create({ title: "Two", message: "" });
            expect(renderedToasts()).toHaveLength(1);
        });

        it("keeps the header timers", () => {
            t.Toast.configure({ maxToasts: 4 });
            t.Toast.create({ title: "Hi", message: "" });
            expect(renderedToasts()[0].querySelector(".timer")!.textContent).toBe("just now");
        });

        it("keeps a theme set earlier", () => {
            t.Toast.setTheme(t.TOAST_THEME.DARK);
            t.Toast.configure({ maxToasts: 4 });
            t.Toast.create({ title: "Hi", message: "" });
            expect(renderedToasts()[0].style.backgroundColor).toBe("var(--body-bg-color-dark)");
        });

        it("keeps the placement", () => {
            t.Toast.setPlacement(t.TOAST_PLACEMENT.BOTTOM_LEFT);
            t.Toast.configure({ maxToasts: 4 });
            expect(container().className).toBe("toast-container position-fixed bottom-0 start-0");
        });

        it("keeps the queue off", () => {
            t.Toast.enableQueue(false);
            t.Toast.configure({ maxToasts: 1 });
            const first = t.Toast.create({ title: "One", message: "" });
            t.Toast.create({ title: "Two", message: "" });
            first.hide();
            expect(renderedToasts()).toHaveLength(0);
        });

        it("treats options set to undefined as left out", () => {
            t.Toast.setPlacement(t.TOAST_PLACEMENT.BOTTOM_LEFT);
            t.Toast.configure({ placement: undefined, theme: undefined });
            expect(container().className).toBe("toast-container position-fixed bottom-0 start-0");
        });

        it("does nothing when called with no options", () => {
            const error = vi.spyOn(console, "error").mockImplementation(() => {});
            t.Toast.setPlacement(t.TOAST_PLACEMENT.BOTTOM_LEFT);
            t.Toast.configure();
            t.Toast.configure({});
            expect(error).not.toHaveBeenCalled();
            expect(container().className).toBe("toast-container position-fixed bottom-0 start-0");
        });
    });

    it("still applies falsy settings: timers DISABLED and enableQueue false", () => {
        t.Toast.configure({ maxToasts: 1, enableTimers: t.TOAST_TIMERS.DISABLED, enableQueue: false });
        const first = t.Toast.create({ title: "One", message: "" });
        t.Toast.create({ title: "Two", message: "" });
        expect(renderedToasts()[0].querySelector(".timer")).toBeNull();
        first.hide();
        expect(renderedToasts()).toHaveLength(0);
    });
});
