import { beforeEach, describe, expect, it } from "vitest";
import { hide, loadToaster, renderedToasts, type Toaster } from "./load";
import type { TOAST_STATUS } from "../src/toaster";

let t: Toaster;

beforeEach(async () => {
    t = await loadToaster();
});

function only(): HTMLElement {
    const toasts = renderedToasts();
    expect(toasts).toHaveLength(1);
    return toasts[0];
}

describe("create", () => {
    it("renders the title as text and the message as HTML", () => {
        t.Toast.create({ title: "<b>Title</b>", message: "Hello <em>world</em>" });
        const toast = only();
        expect(toast.querySelector(".toast-title")!.textContent).toBe("<b>Title</b>");
        expect(toast.querySelector(".toast-body em")!.textContent).toBe("world");
    });

    it("adds custom classes to the toast", () => {
        t.Toast.create({ title: "Hi", message: "", classes: ["custom-a", "custom-b"] });
        expect(only().classList).toContain("custom-a");
        expect(only().classList).toContain("custom-b");
    });

    it("starts each toast from a clean template", () => {
        t.Toast.create({ title: "First", message: "", status: t.TOAST_STATUS.DANGER, classes: ["x"] });
        t.Toast.create({ title: "Second", message: "" });
        const second = renderedToasts()[1];
        expect(second.classList).not.toContain("x");
        expect(second.getAttribute("role")).toBe("status");
        expect(second.querySelector(".status-icon")!.className).toBe("status-icon bi me-2 d-none");
    });

    it("hands the toast to Bootstrap and removes it from the page once hidden", () => {
        t.Toast.create({ title: "Hi", message: "" });
        const toast = only();
        hide(toast);
        expect(renderedToasts()).toHaveLength(0);
    });
});

describe("status", () => {
    const cases: [keyof typeof TOAST_STATUS, string, string, string][] = [
        ["SUCCESS", "text-success bi-check-circle-fill", "status", "polite"],
        ["DANGER", "text-danger bi-x-circle-fill", "alert", "assertive"],
        ["WARNING", "text-warning bi-exclamation-circle-fill", "alert", "assertive"],
        ["INFO", "text-info bi-info-circle-fill", "status", "polite"],
    ];

    it.each(cases)("%s shows %s with role=%s and aria-live=%s", (status, icon, role, live) => {
        t.Toast.create({ title: "Hi", message: "", status: t.TOAST_STATUS[status] });
        const toast = only();
        expect(toast.querySelector(".status-icon")!.className).toBe(`status-icon bi me-2 ${icon}`);
        expect(toast.getAttribute("role")).toBe(role);
        expect(toast.getAttribute("aria-live")).toBe(live);
    });

    it("hides the icon when no status is given", () => {
        t.Toast.create({ title: "Hi", message: "" });
        expect(only().querySelector(".status-icon")!.classList).toContain("d-none");
    });
});

describe("timeout", () => {
    it("sets Bootstrap's autohide delay when greater than 0", () => {
        t.Toast.create({ title: "Hi", message: "", timeout: 5000 });
        expect(only().getAttribute("data-bs-autohide")).toBe("true");
        expect(only().getAttribute("data-bs-delay")).toBe("5000");
    });

    it.each([0, undefined])("leaves the toast up until dismissed when %s", (timeout) => {
        t.Toast.create({ title: "Hi", message: "", timeout });
        expect(only().getAttribute("data-bs-autohide")).toBe("false");
        expect(only().hasAttribute("data-bs-delay")).toBe(false);
    });
});

describe("queue", () => {
    function createMany(n: number) {
        for (let i = 1; i <= n; i++) t.Toast.create({ title: `Toast ${i}`, message: "" });
    }
    const titles = () => renderedToasts().map((el) => el.querySelector(".toast-title")!.textContent);

    it("holds toasts over the limit and shows them in order as others are hidden", () => {
        t.Toast.setMaxCount(2);
        createMany(4);
        expect(titles()).toEqual(["Toast 1", "Toast 2"]);

        hide(renderedToasts()[0]);
        expect(titles()).toEqual(["Toast 2", "Toast 3"]);

        hide(renderedToasts()[0]);
        hide(renderedToasts()[0]);
        expect(titles()).toEqual(["Toast 4"]);
    });

    it("drops toasts over the limit when disabled", () => {
        t.Toast.setMaxCount(1);
        t.Toast.enableQueue(false);
        createMany(2);
        hide(renderedToasts()[0]);
        expect(renderedToasts()).toHaveLength(0);
    });

    it("throws away anything already queued when disabled", () => {
        t.Toast.setMaxCount(1);
        createMany(3);
        t.Toast.enableQueue(false);
        hide(renderedToasts()[0]);
        expect(renderedToasts()).toHaveLength(0);
    });
});

describe("classes", () => {
    const classesOf = () => Array.from(only().classList).filter((c) => c !== "toast");

    it.each([
        ["an array of single names", ["bg-primary", "text-white"]],
        ["a plain string, from JavaScript", "bg-primary text-white" as unknown as string[]],
        ["array entries that hold several names", ["bg-primary text-white"]],
        ["extra and mixed whitespace", ["  bg-primary\ttext-white ", ""]],
    ])("accepts %s", (_case, classes) => {
        t.Toast.create({ title: "Hi", message: "", classes });
        expect(classesOf()).toEqual(["bg-primary", "text-white"]);
    });

    it("adds nothing for an empty string", () => {
        t.Toast.create({ title: "Hi", message: "", classes: "" as unknown as string[] });
        expect(classesOf()).toEqual([]);
    });
});

describe("dismissible", () => {
    it.each([undefined, true])("keeps the close button when %s", (dismissible) => {
        t.Toast.create({ title: "Hi", message: "", dismissible });
        expect(only().querySelector(".btn-close")).not.toBeNull();
    });

    it("removes the close button when false", () => {
        t.Toast.create({ title: "Hi", message: "", dismissible: false });
        expect(only().querySelector(".btn-close")).toBeNull();
        expect(only().querySelector(".toast-title")!.textContent).toBe("Hi");
    });

    it("leaves the next toast's close button alone", () => {
        t.Toast.create({ title: "One", message: "", dismissible: false });
        t.Toast.create({ title: "Two", message: "" });
        expect(renderedToasts()[1].querySelector(".btn-close")).not.toBeNull();
    });
});

describe("classes from JavaScript callers", () => {
    it("turns non-string entries into class names, as classList.add() always did", () => {
        t.Toast.create({ title: "Hi", message: "", classes: [5, null] as unknown as string[] });
        expect(only().classList).toContain("5");
        expect(only().classList).toContain("null");
    });
});

describe("html", () => {
    const markup = 'Welcome <b>ann</b> & <img src=x onerror="x">';

    it.each([undefined, true])("inserts the message as HTML when %s", (html) => {
        t.Toast.create({ title: "Hi", message: "Hello <em>world</em>", html });
        const body = only().querySelector(".toast-body")!;
        expect(body.querySelector("em")!.textContent).toBe("world");
    });

    it("inserts the message as plain text when false", () => {
        t.Toast.create({ title: "Hi", message: markup, html: false });
        const body = only().querySelector(".toast-body")!;
        expect(body.querySelector("b")).toBeNull();
        expect(body.querySelector("img")).toBeNull();
        expect(body.textContent).toBe(markup);
    });

    it("leaves the next toast's message as HTML", () => {
        t.Toast.create({ title: "One", message: markup, html: false });
        t.Toast.create({ title: "Two", message: "Hello <em>world</em>" });
        expect(renderedToasts()[1].querySelector(".toast-body em")).not.toBeNull();
    });
});
