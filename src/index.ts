/**
 * ES module entry: `import { Toast, TOAST_STATUS } from "@cadamsmith/bootstrap-toaster"`.
 *
 * Uses Bootstrap's Toast plugin from the `bootstrap` package (a peer dependency)
 * rather than a global `window.bootstrap`, which Bootstrap's own ES modules don't set.
 */
import { Toast as BootstrapToast } from "bootstrap";
import { setBootstrapToast } from "./toaster.js";

setBootstrapToast(BootstrapToast);

export { Toast, TOAST_STATUS, TOAST_PLACEMENT, TOAST_THEME, TOAST_TIMERS } from "./toaster.js";
export type { IToastOptions, IToastHandle, IConfiguration } from "./toaster.js";
