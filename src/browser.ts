/**
 * Script-tag entry, built to dist/bootstrap-toaster(.min).js.
 *
 * Exposes the same globals the library always has (Toast, TOAST_STATUS,
 * TOAST_PLACEMENT, TOAST_THEME, TOAST_TIMERS) and uses Bootstrap from
 * `window.bootstrap`, looked up each time a toast is shown.
 */
import { Toast, TOAST_PLACEMENT, TOAST_STATUS, TOAST_THEME, TOAST_TIMERS } from "./toaster.js";

Object.assign(window, { Toast, TOAST_STATUS, TOAST_PLACEMENT, TOAST_THEME, TOAST_TIMERS });
