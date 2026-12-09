/// <reference path="../../src/global.d.ts" />
// Type-only check of the script-tag globals (src/global.d.ts), run by `npm run typecheck`.
// Not executed: written the way a TypeScript page loading the script tag would use them.

Toast.configure({ maxToasts: 3, placement: TOAST_PLACEMENT.BOTTOM_RIGHT, theme: TOAST_THEME.DARK });
Toast.enableTimers(TOAST_TIMERS.COUNTDOWN);
Toast.create({ title: "Saved", message: "Done", status: TOAST_STATUS.SUCCESS, timeout: 5000 });

// Enums are usable as types too.
const status: TOAST_STATUS = TOAST_STATUS.WARNING;
const options: IToastOptions = { title: "Hi", message: "There", status };
const config: IConfiguration = { enableQueue: false };
Toast.create(options);
Toast.configure(config);

// create() returns a handle; class entries may hold several names; close button is optional.
const handle: IToastHandle = Toast.create({ title: "Saving", message: "", classes: ["bg-primary text-white"], dismissible: false });
const element: HTMLElement = handle.element;
handle.hide();
Toast.create({ title: "Hi", message: "", classes: ["bg-primary", "text-white"] });

// @ts-expect-error: title and message are required
Toast.create({ status: TOAST_STATUS.INFO });
// @ts-expect-error: not a status
const badStatus: TOAST_STATUS = "success";
// @ts-expect-error: private
Toast.render;

export {};
