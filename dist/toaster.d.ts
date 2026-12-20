/**
 * Copyright (c) 2021 Peyton Gasink
 * Distributed under MIT License.
 *
 * This file contains all the necessary scripting to programmatically
 * generate Bootstrap toasts. On first use it inserts a container at the bottom
 * of the DOM, then fills a toast template and inserts it into the container.
 *
 * Configuration options are also provided for toast placement, light & dark themes,
 * and the maximum number of toasts allowed on the page at a given time.
 */
/** Defines the valid status options for toasts. */
export declare enum TOAST_STATUS {
    SUCCESS = 1,
    DANGER = 2,
    WARNING = 3,
    INFO = 4
}
/** Defines the valid placement options for the toast container. */
export declare enum TOAST_PLACEMENT {
    TOP_LEFT = 1,
    TOP_CENTER = 2,
    TOP_RIGHT = 3,
    MIDDLE_LEFT = 4,
    MIDDLE_CENTER = 5,
    MIDDLE_RIGHT = 6,
    BOTTOM_LEFT = 7,
    BOTTOM_CENTER = 8,
    BOTTOM_RIGHT = 9
}
/** Defines the valid options for toast themes. */
export declare enum TOAST_THEME {
    LIGHT = 1,
    DARK = 2
}
/** Defines the valid options for toast header timers. */
export declare enum TOAST_TIMERS {
    DISABLED = 0,
    ELAPSED = 1,
    COUNTDOWN = 2
}
export interface IToastOptions {
    /** The toast's heading, as plain text. */
    title: string;
    /**
     * The toast's body, inserted as HTML so it can hold links and formatting.
     * Never put untrusted input here (anything a user typed, for example) without
     * escaping it: it would be a cross-site scripting risk.
     */
    message: string;
    status?: TOAST_STATUS;
    timeout?: number;
    /**
     * Extra classes for the toast element. An entry may hold several space-separated
     * names: ["bg-primary", "text-white"] and ["bg-primary text-white"] are the same.
     */
    classes?: string[];
    /**
     * Whether the toast has a close button. Defaults to true. With false, a toast with
     * no timeout can only be closed from code, through the handle create() returns.
     */
    dismissible?: boolean;
    /**
     * Whether `message` is inserted as HTML. Defaults to true, so HTML in the message
     * (links, emphasis) is rendered. With false, `message` is inserted as plain text:
     * tags and entities show as written, so text that came from a user is safe to pass.
     */
    html?: boolean;
}
/** Returned by Toast.create() to work with the toast after creating it. */
export interface IToastHandle {
    /** The toast's element. Exists straight away, even while the toast waits in the queue. */
    element: HTMLElement;
    /**
     * Hides the toast. A queued toast is taken out of the queue and never shown.
     * Does nothing if the toast is already hidden or was never going to be shown.
     */
    hide(): void;
}
export interface IConfiguration {
    maxToasts?: number;
    placement?: TOAST_PLACEMENT;
    theme?: TOAST_THEME;
    enableTimers?: TOAST_TIMERS;
    enableQueue?: boolean;
}
/** The part of Bootstrap 5's Toast plugin this library uses. */
export interface BootstrapToastConstructor {
    new (element: HTMLElement): {
        show(): void;
        hide(): void;
    };
}
export declare class Toast {
    /** Maximum amount of toasts to be allowed on the page at once. */
    private static maxToastCount;
    /** Number of toasts currently rendered on the page. */
    private static currentToastCount;
    /** Controls whether toasts will have elapsed or countdown timers. */
    private static timersEnabled;
    /** Controls whether to queue toasts that exceed the maximum toast count. */
    private static queueEnabled;
    private static queue;
    /**
     * Shorthand function for quickly setting multiple global toast configurations.
     * Options left out (or undefined) keep their current setting.
     * @param {IConfiguration} options Object containing the toast options to change.
     */
    static configure(options?: IConfiguration): void;
    /**
     * Sets the maximum number of toasts allowed on the page at once.
     * @param {number} maxToasts Maximum number of toasts allowed on the page at once.
     */
    static setMaxCount(maxToasts: number | null | undefined): void;
    /**
     * Sets the toast container's placement.
     * @param {TOAST_PLACEMENT} placement Placement of the toast container.
     */
    static setPlacement(placement?: TOAST_PLACEMENT): void;
    /**
     * Sets the toasts' theme to light or dark. If unset, they will follow OS light/dark preference.
     * @param {TOAST_THEME} theme The toast theme.
     */
    static setTheme(theme?: TOAST_THEME | null): void;
    /**
     * Sets whether timers in the toast header will display elapsed time or a countdown.
     * Timers display elapsed time by default.
     * @param type The timer type.
     */
    static enableTimers(type?: TOAST_TIMERS): void;
    /**
     * Enables or disables toasts queueing after the maximum toast count is reached.
     * Queuing is enabled by default.
     * @param {boolean} enabled Controls whether queue is enabled.
     */
    static enableQueue(enabled?: boolean): void;
    /**
     * Endpoint to generate Bootstrap toasts from a template and insert their HTML onto the page,
     * run timers for each's elapsed time since appearing, and remove them from the
     * DOM after they are hidden. Caps toast count at maxToastCount.
     * @param {IToastOptions} toastOptions Object containing all the desired toast options.
     * @returns {IToastHandle} The toast's element and a way to hide it from code.
     */
    static create(toastOptions: IToastOptions): IToastHandle;
    /**
     * Hides a toast created by create(), wherever it is in its life.
     * @param {IToast} toastInfo The toast to hide.
     */
    private static hideToast;
    /**
     * Sets the status icon and modifies ARIA properties if the context necessitates it
     * @param {HTMLElement} toastEl The HTML of the toast being modified.
     * @param {TOAST_STATUS} status The integer value representing the toast's status.
     */
    private static setStatus;
    /**
     * Inserts toast HTML onto page and sets up for toast deletion.
     * @param {IToast} toastInfo The toast object to be rendered.
     */
    private static render;
    /**
     * Handles the rendering of the timer in the toast header.
     * @param toastInfo The toast object to be rendered.
     */
    private static renderTimer;
    /**
     * Counts down the whole seconds left before Bootstrap hides the toast, rounded up.
     *
     * Bootstrap pauses autohide while the pointer is over the toast or focus is inside it,
     * and when both have left, starts the full delay again. This follows the same events
     * and rules (see Toast._onInteraction in Bootstrap 5), so the two stay in step: the
     * countdown holds while paused, then restarts from the full timeout.
     * @param toastInfo The toast being shown.
     * @param timer The header element that shows the time left.
     * @param timeout The toast's delay in milliseconds.
     */
    private static runCountdown;
    /**
     * @deprecated This will be removed in a future version. Migrate to the new configure method.
     *
     * Shorthand function for quickly setting multiple global toast configurations.
     * @param {number} maxToasts The maximum number of toasts allowed on the page at once.
     * @param {number} placement The toast container's placement on-screen, defaults to top right. This will not affect small screens in portrait.
     * @param {number} theme The toasts' theme, either light or dark. If unset, they will follow OS light/dark preference.
     * @param {boolean} enableTimers Controls whether elapsed time will be displayed in the toast header.
     */
    static oldConfigure(maxToasts?: number | null, placement?: number, theme?: number | null, enableTimers?: boolean): void;
    /**
     * @deprecated This will be removed in a future version. Migrate to the new create method.
     *
     * Endpoint to generate Bootstrap toasts from a template and insert their HTML onto the page,
     * run timers for each's elapsed time since appearing, and remove them from the
     * DOM after they are hidden. Caps toast count at maxToastCount.
     * @param {string} title The text of the toast's header.
     * @param {string} message The text of the toast's body.
     * @param {TOAST_STATUS} status The status/urgency of the toast. Affects status icon and ARIA accessibility features. Defaults to 0, which renders no icon.
     * @param {number} timeout Time in ms until toast disappears automatically. Defaults to 0, which is indefinite.
     */
    static oldCreate(title: string, message: string, status?: TOAST_STATUS, timeout?: number): void;
    /**
     * @deprecated This will be removed in a future version. Migrate to the new enableTimers method.
     *
     * Enables or disables toasts displaying elapsed time since appearing in the header.
     * Timers are enabled by default.
     * @param {boolean} enabled Controls whether elapsed time will be displayed in the toast header.
     */
    static oldEnableTimers(enabled: boolean): void;
}
