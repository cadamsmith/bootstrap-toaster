import { beforeEach, describe, expect, it } from "vitest";
import { bootstrapHideCalls, container, hide, loadToaster, renderedToasts, type Toaster } from "./load";

let t: Toaster;

beforeEach(async () => {
    t = await loadToaster();
});

const titles = () => renderedToasts().map((el) => el.querySelector(".toast-title")!.textContent);

describe("the handle create() returns", () => {
    it("gives the toast's element", () => {
        const handle = t.Toast.create({ title: "Hi", message: "" });
        expect(handle.element).toBe(renderedToasts()[0]);
    });

    it("hide() hides a shown toast through Bootstrap, which removes it from the page", () => {
        const handle = t.Toast.create({ title: "Hi", message: "" });
        handle.hide();
        expect(bootstrapHideCalls).toBe(1);
        expect(renderedToasts()).toHaveLength(0);
    });

    it("hide() lets the next queued toast in, like any other hide", () => {
        t.Toast.setMaxCount(1);
        const first = t.Toast.create({ title: "First", message: "" });
        t.Toast.create({ title: "Second", message: "" });
        first.hide();
        expect(titles()).toEqual(["Second"]);
    });

    it("hide() on a queued toast takes it out of the queue so it's never shown", () => {
        t.Toast.setMaxCount(1);
        t.Toast.create({ title: "First", message: "" });
        const second = t.Toast.create({ title: "Second", message: "" });
        t.Toast.create({ title: "Third", message: "" });

        expect(second.element.isConnected).toBe(false);
        second.hide();
        expect(bootstrapHideCalls).toBe(0);

        hide(renderedToasts()[0]);
        expect(titles()).toEqual(["Third"]);
        hide(renderedToasts()[0]);
        expect(renderedToasts()).toHaveLength(0);
    });

    it("hide() does nothing for a toast that's already hidden", () => {
        const handle = t.Toast.create({ title: "Hi", message: "" });
        hide(handle.element);
        handle.hide();
        handle.hide();
        expect(bootstrapHideCalls).toBe(0);
    });

    it("hide() twice on a shown toast only hides it once", () => {
        t.Toast.setMaxCount(1);
        const first = t.Toast.create({ title: "First", message: "" });
        t.Toast.create({ title: "Second", message: "" });
        first.hide();
        first.hide();
        expect(bootstrapHideCalls).toBe(1);
        expect(titles()).toEqual(["Second"]);
    });

    it("a toast dropped because the queue is off still returns a handle, whose hide() does nothing", () => {
        t.Toast.setMaxCount(1);
        t.Toast.enableQueue(false);
        t.Toast.create({ title: "First", message: "" });
        const dropped = t.Toast.create({ title: "Dropped", message: "" });

        expect(dropped.element.querySelector(".toast-title")!.textContent).toBe("Dropped");
        dropped.hide();
        expect(bootstrapHideCalls).toBe(0);
        expect(titles()).toEqual(["First"]);
    });

    it("hide() on a toast that was queued when the queue was turned off does nothing", () => {
        t.Toast.setMaxCount(1);
        t.Toast.create({ title: "First", message: "" });
        const queued = t.Toast.create({ title: "Queued", message: "" });
        t.Toast.enableQueue(false);
        queued.hide();
        expect(bootstrapHideCalls).toBe(0);
        expect(container().contains(queued.element)).toBe(false);
    });
});
