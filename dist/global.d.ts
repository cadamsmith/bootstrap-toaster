/**
 * Types for the script-tag build (dist/bootstrap-toaster.js), which sets these globals.
 *
 * Add to tsconfig.json:  "types": ["@cadamsmith/bootstrap-toaster/global"]
 * or to a file:          /// <reference types="@cadamsmith/bootstrap-toaster/global" />
 *
 * Every declaration points at the module's own types, so the two can't drift apart.
 * Each enum is declared as both a value (TOAST_STATUS.SUCCESS) and a type
 * (let status: TOAST_STATUS), the way the old global declarations allowed.
 */

declare const Toast: typeof import("./toaster.js").Toast;

declare const TOAST_STATUS: typeof import("./toaster.js").TOAST_STATUS;
type TOAST_STATUS = import("./toaster.js").TOAST_STATUS;

declare const TOAST_PLACEMENT: typeof import("./toaster.js").TOAST_PLACEMENT;
type TOAST_PLACEMENT = import("./toaster.js").TOAST_PLACEMENT;

declare const TOAST_THEME: typeof import("./toaster.js").TOAST_THEME;
type TOAST_THEME = import("./toaster.js").TOAST_THEME;

declare const TOAST_TIMERS: typeof import("./toaster.js").TOAST_TIMERS;
type TOAST_TIMERS = import("./toaster.js").TOAST_TIMERS;

type IToastOptions = import("./toaster.js").IToastOptions;
type IToastHandle = import("./toaster.js").IToastHandle;
type IConfiguration = import("./toaster.js").IConfiguration;
