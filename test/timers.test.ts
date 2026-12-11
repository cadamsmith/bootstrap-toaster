import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hide, loadToaster, renderedToasts, type Toaster } from "./load";

let t: Toaster;

beforeEach(async () => {
    vi.useFakeTimers();
    t = await loadToaster();
});

afterEach(() => {
    vi.useRealTimers();
});

function timerText(): string | null | undefined {
    return renderedToasts()[0].querySelector(".timer")?.textContent;
}

describe("elapsed timer (default)", () => {
    it("reads 'just now', then counts up each minute", () => {
        t.Toast.create({ title: "Hi", message: "" });
        expect(timerText()).toBe("just now");
        vi.advanceTimersByTime(60_000);
        expect(timerText()).toBe("1m ago");
        vi.advanceTimersByTime(120_000);
        expect(timerText()).toBe("3m ago");
    });

    it("stops once the toast is hidden", () => {
        t.Toast.create({ title: "Hi", message: "" });
        expect(vi.getTimerCount()).toBe(1);
        hide(renderedToasts()[0]);
        expect(vi.getTimerCount()).toBe(0);
    });
});

describe("countdown timer", () => {
    beforeEach(() => {
        t.Toast.enableTimers(t.TOAST_TIMERS.COUNTDOWN);
    });

    it("counts down the seconds left before the toast hides", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 5000 });
        expect(timerText()).toBe("5s");
        vi.advanceTimersByTime(1000);
        expect(timerText()).toBe("4s");
        vi.advanceTimersByTime(3000);
        expect(timerText()).toBe("1s");
    });

    it("stops once the toast is hidden", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 5000 });
        hide(renderedToasts()[0]);
        expect(vi.getTimerCount()).toBe(0);
    });

    it("rounds a timeout that isn't whole seconds up, never showing a fraction", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 1500 });
        expect(timerText()).toBe("2s");
        vi.advanceTimersByTime(1000);
        expect(timerText()).toBe("1s");
    });

    it("holds while the pointer is over the toast, then restarts from the full timeout", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 3000 });
        const toast = renderedToasts()[0];
        vi.advanceTimersByTime(1000);
        expect(timerText()).toBe("2s");

        toast.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
        vi.advanceTimersByTime(10_000);
        expect(timerText()).toBe("2s");

        toast.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
        expect(timerText()).toBe("3s");
        vi.advanceTimersByTime(2000);
        expect(timerText()).toBe("1s");
    });

    it("holds while focus is inside the toast", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 3000 });
        const close = renderedToasts()[0].querySelector(".btn-close")!;
        close.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        vi.advanceTimersByTime(10_000);
        expect(timerText()).toBe("3s");

        close.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        vi.advanceTimersByTime(1000);
        expect(timerText()).toBe("2s");
    });

    it("stays held until both the pointer and focus have left", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 3000 });
        const toast = renderedToasts()[0];
        toast.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
        toast.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        toast.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
        vi.advanceTimersByTime(5000);
        expect(timerText()).toBe("3s");

        toast.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        vi.advanceTimersByTime(1000);
        expect(timerText()).toBe("2s");
    });

    it("keeps holding when the pointer moves between elements inside the toast", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 3000 });
        const toast = renderedToasts()[0];
        const body = toast.querySelector(".toast-body")!;
        toast.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
        vi.advanceTimersByTime(1000);
        toast.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, relatedTarget: body }));
        vi.advanceTimersByTime(5000);
        expect(timerText()).toBe("3s");
        expect(vi.getTimerCount()).toBe(0);
    });

    it("doesn't restart once the toast is hidden, even if focus leaves it afterwards", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 3000 });
        const toast = renderedToasts()[0];
        toast.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        hide(toast);
        toast.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        expect(vi.getTimerCount()).toBe(0);
    });

    it("removes the timer for a toast with no timeout", () => {
        t.Toast.create({ title: "Hi", message: "" });
        expect(renderedToasts()[0].querySelector(".timer")).toBeNull();
        expect(vi.getTimerCount()).toBe(0);
    });
});

describe("disabled timer", () => {
    it("removes the timer from the header", () => {
        t.Toast.enableTimers(t.TOAST_TIMERS.DISABLED);
        t.Toast.create({ title: "Hi", message: "", timeout: 5000 });
        expect(renderedToasts()[0].querySelector(".timer")).toBeNull();
        expect(vi.getTimerCount()).toBe(0);
    });
});
