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
