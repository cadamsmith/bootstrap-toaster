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

/**
 * Container that generated toasts will be inserted into. Created the first time it's
 * needed, not when the script loads, so the library can be imported where there is no
 * document (server-side rendering) or loaded in <head> before <body> exists.
 */
let toastContainerEl: HTMLDivElement | undefined;

/** Returns the toast container, creating it and adding it to <body> as needed. */
function toastContainer(): HTMLDivElement {
    if (!toastContainerEl) {
        toastContainerEl = document.createElement("div");
        toastContainerEl.id = "toastContainer";
        toastContainerEl.className = "toast-container position-fixed top-0 end-0";
        toastContainerEl.setAttribute("aria-live", "polite");
    }
    // Before <body> exists (a script in <head>), settings go on the detached container,
    // and it's added to the page on a later call.
    if (!toastContainerEl.parentNode && document.body) {
        document.body.appendChild(toastContainerEl);
    }
    return toastContainerEl;
}

/** HTML markup for the toast template. Created the first time it's needed. */
let toastTemplateEl: HTMLDivElement | undefined;

function toastTemplate(): HTMLDivElement {
    if (!toastTemplateEl) {
        toastTemplateEl = document.createElement("div");
        toastTemplateEl.className = "toast";
        toastTemplateEl.setAttribute("role", "status");
        toastTemplateEl.setAttribute("aria-live", "polite");
        toastTemplateEl.setAttribute("aria-atomic", "true");
        toastTemplateEl.setAttribute("data-bs-autohide", "false");
        toastTemplateEl.innerHTML = `
        <div class="toast-header">
            <span class="status-icon bi me-2" aria-hidden="true"></span>
            <strong class="me-auto toast-title"></strong>
            <small class="timer" aria-hidden="true"></small>
            <button type="button" class="btn-close ms-2" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
        <div class="toast-body"></div>`;
    }
    return toastTemplateEl;
}

/** Defines the valid status options for toasts. */
export enum TOAST_STATUS {
    SUCCESS = 1,
    DANGER,
    WARNING,
    INFO,
}
/** Defines the valid placement options for the toast container. */
export enum TOAST_PLACEMENT {
    TOP_LEFT = 1,
    TOP_CENTER,
    TOP_RIGHT,
    MIDDLE_LEFT,
    MIDDLE_CENTER,
    MIDDLE_RIGHT,
    BOTTOM_LEFT,
    BOTTOM_CENTER,
    BOTTOM_RIGHT,
}
/** Defines the valid options for toast themes. */
export enum TOAST_THEME {
    LIGHT = 1,
    DARK,
}
/** Defines the valid options for toast header timers. */
export enum TOAST_TIMERS {
    DISABLED,
    ELAPSED,
    COUNTDOWN,
}

/** Where a toast is in its life: waiting in the queue, on the page, fading out, or gone. */
type ToastState = "queued" | "shown" | "hiding" | "hidden";

interface IToast {
    toast: HTMLElement;
    timeout?: number;
    /** Undefined for a toast that was dropped because it was over the limit with the queue off. */
    state?: ToastState;
    /** Bootstrap's Toast instance, once the toast has been shown. */
    bootstrapToast?: { hide(): void };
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
    new (element: HTMLElement): { show(): void; hide(): void };
}

/**
 * Where Bootstrap's Toast plugin comes from. By default it is looked up on
 * `window.bootstrap` each time a toast is shown, so the page can load Bootstrap
 * before or after this library. The ES module entry replaces it with an import.
 */
let resolveBootstrapToast = (): BootstrapToastConstructor =>
    (window as unknown as { bootstrap: { Toast: BootstrapToastConstructor } }).bootstrap.Toast;

/** @internal Used by the ES module entry to supply Bootstrap's Toast plugin. */
export function setBootstrapToast(toast: BootstrapToastConstructor): void {
    resolveBootstrapToast = () => toast;
}

export class Toast {
    /** Maximum amount of toasts to be allowed on the page at once. */
    private static maxToastCount: number = 4;
    /** Number of toasts currently rendered on the page. */
    private static currentToastCount: number = 0;
    /** Controls whether toasts will have elapsed or countdown timers. */
    private static timersEnabled: TOAST_TIMERS | undefined = TOAST_TIMERS.ELAPSED;
    /** Controls whether to queue toasts that exceed the maximum toast count. */
    private static queueEnabled: boolean = true;

    private static queue: IToast[] = [];

    /**
     * Shorthand function for quickly setting multiple global toast configurations.
     * Options left out (or undefined) keep their current setting.
     * @param {IConfiguration} options Object containing the toast options to change.
     */
    public static configure(options?: IConfiguration): void {
        // Compare with undefined, not truthiness: TOAST_TIMERS.DISABLED (0) and
        // enableQueue: false are real settings. null is passed on: oldConfigure()
        // relies on theme: null clearing the theme.
        if (options?.maxToasts !== undefined) this.setMaxCount(options.maxToasts);
        if (options?.placement !== undefined) this.setPlacement(options.placement);
        if (options?.theme !== undefined) this.setTheme(options.theme);
        if (options?.enableTimers !== undefined) this.enableTimers(options.enableTimers);
        if (options?.enableQueue !== undefined) this.enableQueue(options.enableQueue);
    }

    /**
     * Sets the maximum number of toasts allowed on the page at once.
     * @param {number} maxToasts Maximum number of toasts allowed on the page at once.
     */
    public static setMaxCount(maxToasts: number | null | undefined): void {
        // Only null is skipped: undefined falls through to the error below, as it always has.
        if (maxToasts !== null) {
            if (maxToasts !== undefined && maxToasts > 0) {
                this.maxToastCount = maxToasts;
            } else {
                console.error("The maximum number of toasts must be greater than 0. Reverting to default.");
            }
        }
    }

    /**
     * Sets the toast container's placement.
     * @param {TOAST_PLACEMENT} placement Placement of the toast container.
     */
    public static setPlacement(placement?: TOAST_PLACEMENT): void {
        const container = toastContainer();
        container.className = "toast-container position-fixed";
        switch (placement) {
            case TOAST_PLACEMENT.TOP_LEFT:
                container.classList.add("top-0", "start-0");
                break;
            case TOAST_PLACEMENT.TOP_CENTER:
                container.classList.add("top-0", "start-50", "translate-middle-x");
                break;
            case TOAST_PLACEMENT.TOP_RIGHT:
                container.classList.add("top-0", "end-0");
                break;
            case TOAST_PLACEMENT.MIDDLE_LEFT:
                container.classList.add("top-50", "start-0", "translate-middle-y");
                break;
            case TOAST_PLACEMENT.MIDDLE_CENTER:
                container.classList.add("top-50", "start-50", "translate-middle");
                break;
            case TOAST_PLACEMENT.MIDDLE_RIGHT:
                container.classList.add("top-50", "end-0", "translate-middle-y");
                break;
            case TOAST_PLACEMENT.BOTTOM_LEFT:
                container.classList.add("bottom-0", "start-0");
                break;
            case TOAST_PLACEMENT.BOTTOM_CENTER:
                container.classList.add("bottom-0", "start-50", "translate-middle-x");
                break;
            case TOAST_PLACEMENT.BOTTOM_RIGHT:
                container.classList.add("bottom-0", "end-0");
                break;
            default:
                container.classList.add("top-0", "end-0");
                break;
        }
    }

    /**
     * Sets the toasts' theme to light or dark. If unset, they will follow OS light/dark preference.
     * @param {TOAST_THEME} theme The toast theme.
     */
    public static setTheme(theme: TOAST_THEME | null = null): void {
        const template = toastTemplate();
        const header = template.querySelector<HTMLElement>(".toast-header")!;
        const close = header.querySelector<HTMLElement>(".btn-close")!;
        switch (theme) {
            case TOAST_THEME.LIGHT:
                template.style.backgroundColor = "var(--body-bg-color-light)";
                template.style.color = "var(--text-color-light)";
                header.style.backgroundColor = "var(--header-bg-color-light)";
                header.style.color = "var(--header-color-light)";
                close.style.filter = "unset";
                break;
            case TOAST_THEME.DARK:
                template.style.backgroundColor = "var(--body-bg-color-dark)";
                template.style.color = "var(--text-color-dark)";
                header.style.backgroundColor = "var(--header-bg-color-dark)";
                header.style.color = "var(--header-color-dark)";
                close.style.filter = "invert(1) grayscale(100%) brightness(200%)";
                break;
            default:
                template.removeAttribute("style");
                header.removeAttribute("style");
                close.removeAttribute("style");
                break;
        }
    }

    /**
     * Sets whether timers in the toast header will display elapsed time or a countdown.
     * Timers display elapsed time by default.
     * @param type The timer type.
     */
    public static enableTimers(type?: TOAST_TIMERS): void {
        this.timersEnabled = type;
    }

    /**
     * Enables or disables toasts queueing after the maximum toast count is reached.
     * Queuing is enabled by default.
     * @param {boolean} enabled Controls whether queue is enabled.
     */
    public static enableQueue(enabled: boolean = true): void {
        this.queueEnabled = enabled;
        // Empty the queue once it's disabled.
        if (!enabled) this.queue = [];
    }

    /**
     * Endpoint to generate Bootstrap toasts from a template and insert their HTML onto the page,
     * run timers for each's elapsed time since appearing, and remove them from the
     * DOM after they are hidden. Caps toast count at maxToastCount.
     * @param {IToastOptions} toastOptions Object containing all the desired toast options.
     * @returns {IToastHandle} The toast's element and a way to hide it from code.
     */
    public static create(toastOptions: IToastOptions): IToastHandle {
        const toastEl = toastTemplate().cloneNode(true) as HTMLElement;

        const toastTitle = toastEl.querySelector<HTMLElement>(".toast-title")!;
        toastTitle.innerText = toastOptions.title;

        const toastBody = toastEl.querySelector<HTMLElement>(".toast-body")!;
        if (toastOptions.html === false) {
            toastBody.textContent = toastOptions.message;
        } else {
            toastBody.innerHTML = toastOptions.message;
        }

        // Add any additional classes to the toast
        if (toastOptions.classes) {
            toastEl.classList.add(...splitClasses(toastOptions.classes));
        }

        if (toastOptions.dismissible === false) {
            toastEl.querySelector(".btn-close")!.remove();
        }

        this.setStatus(toastEl, toastOptions.status);

        const toastInfo: IToast = {
            toast: toastEl,
            timeout: toastOptions.timeout,
        };
        const handle: IToastHandle = {
            element: toastEl,
            hide: () => this.hideToast(toastInfo),
        };

        // Add toast to the queue if it would exceed maxToastCount
        if (this.currentToastCount >= this.maxToastCount) {
            if (!this.queueEnabled) return handle;

            toastInfo.state = "queued";
            this.queue.push(toastInfo);
            return handle;
        }

        this.render(toastInfo);
        return handle;
    }

    /**
     * Hides a toast created by create(), wherever it is in its life.
     * @param {IToast} toastInfo The toast to hide.
     */
    private static hideToast(toastInfo: IToast): void {
        switch (toastInfo.state) {
            case "queued": {
                const index = this.queue.indexOf(toastInfo);
                if (index !== -1) this.queue.splice(index, 1);
                toastInfo.state = "hidden";
                break;
            }
            case "shown":
                // Bootstrap fires hidden.bs.toast when done, which removes the toast as usual.
                // Marked first so a second hide() during the fade does nothing.
                toastInfo.state = "hiding";
                toastInfo.bootstrapToast!.hide();
                break;
        }
    }

    /**
     * Sets the status icon and modifies ARIA properties if the context necessitates it
     * @param {HTMLElement} toastEl The HTML of the toast being modified.
     * @param {TOAST_STATUS} status The integer value representing the toast's status.
     */
    private static setStatus(toastEl: HTMLElement, status?: TOAST_STATUS): void {
        const statusIcon = toastEl.querySelector<HTMLElement>(".status-icon")!;

        switch (status) {
            case TOAST_STATUS.SUCCESS:
                statusIcon.classList.add("text-success", "bi-check-circle-fill");
                break;
            case TOAST_STATUS.DANGER:
                statusIcon.classList.add("text-danger", "bi-x-circle-fill");
                toastEl.setAttribute("role", "alert");
                toastEl.setAttribute("aria-live", "assertive");
                break;
            case TOAST_STATUS.WARNING:
                statusIcon.classList.add("text-warning", "bi-exclamation-circle-fill");
                toastEl.setAttribute("role", "alert");
                toastEl.setAttribute("aria-live", "assertive");
                break;
            case TOAST_STATUS.INFO:
                statusIcon.classList.add("text-info", "bi-info-circle-fill");
                break;
            default:
                statusIcon.classList.add("d-none");
                break;
        }
    }

    /**
     * Inserts toast HTML onto page and sets up for toast deletion.
     * @param {IToast} toastInfo The toast object to be rendered.
     */
    private static render(toastInfo: IToast): void {
        // If the timeout is 0, the toast must be dismissed manually
        if (toastInfo.timeout !== undefined && toastInfo.timeout > 0) {
            toastInfo.toast.setAttribute("data-bs-delay", toastInfo.timeout.toString());
            toastInfo.toast.setAttribute("data-bs-autohide", "true");
        }

        this.renderTimer(toastInfo);

        toastContainer().appendChild(toastInfo.toast);
        // Initialize Bootstrap 5's toast plugin
        const BootstrapToast = resolveBootstrapToast();
        const bsToast = new BootstrapToast(toastInfo.toast);
        toastInfo.state = "shown";
        toastInfo.bootstrapToast = bsToast;
        bsToast.show();
        this.currentToastCount++;

        // When the toast hides, remove it from the DOM. Bootstrap can fire this more than once
        // if the toast is hidden again during its fade (say, the close button clicked twice),
        // so only the first one counts.
        toastInfo.toast.addEventListener("hidden.bs.toast", () => {
            if (toastInfo.state === "hidden") return;
            toastInfo.state = "hidden";
            toastInfo.toast.remove();
            this.currentToastCount--;
            if (this.queueEnabled && this.queue.length > 0 && this.currentToastCount < this.maxToastCount) {
                const queuedToast = this.queue.shift()!;
                this.render(queuedToast);
            }
        });
    }

    /**
     * Handles the rendering of the timer in the toast header.
     * @param toastInfo The toast object to be rendered.
     */
    private static renderTimer(toastInfo: IToast): void {
        const timer = toastInfo.toast.querySelector<HTMLElement>(".timer")!;

        switch (this.timersEnabled) {
            case TOAST_TIMERS.ELAPSED: {
                timer.innerText = "just now";
                // Start a timer that updates the text of the time indicator every minute
                // Initially set to 1 because for the first minute the indicator reads "just now"
                let minutes: number = 1;
                const elapsedTimer: ReturnType<typeof setInterval> = setInterval(() => {
                    timer.innerText = `${minutes}m ago`;
                    minutes++;
                }, 60 * 1000);

                // When the toast hides, delete its timer instance
                toastInfo.toast.addEventListener("hidden.bs.toast", () => {
                    clearInterval(elapsedTimer);
                });
                break;
            }
            case TOAST_TIMERS.COUNTDOWN: {
                if (toastInfo.timeout !== undefined && toastInfo.timeout > 0) {
                    this.runCountdown(toastInfo, timer, toastInfo.timeout);
                    break;
                }
                // A countdown needs a timeout: without one, fall through and remove the timer.
            }
            // falls through
            default: {
                const toastHeader = toastInfo.toast.querySelector<HTMLElement>(".toast-header")!;
                toastHeader.removeChild(timer);
                break;
            }
        }
    }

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
    private static runCountdown(toastInfo: IToast, timer: HTMLElement, timeout: number): void {
        let endsAt = 0;
        let interval: ReturnType<typeof setInterval> | undefined;
        let hasMouse = false;
        let hasKeyboard = false;
        let stopped = false;

        const show = () => {
            const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
            timer.innerText = `${seconds}s`;
        };
        const start = () => {
            endsAt = Date.now() + timeout;
            show();
            interval = setInterval(show, 1000);
        };
        const pause = () => {
            clearInterval(interval);
            interval = undefined;
        };

        const onInteraction = (event: Event, isInteracting: boolean) => {
            if (event.type === "mouseover" || event.type === "mouseout") hasMouse = isInteracting;
            else hasKeyboard = isInteracting;

            if (isInteracting) {
                pause();
                return;
            }
            // Moving between elements inside the toast isn't leaving it.
            const next = (event as MouseEvent | FocusEvent).relatedTarget as Node | null;
            if (next && toastInfo.toast.contains(next)) return;
            // Don't restart for a toast on its way out: clicking the close button focuses
            // it, and a focusout after the toast is gone would leave an interval running.
            if (hasMouse || hasKeyboard || interval !== undefined || stopped || toastInfo.state !== "shown") return;
            start();
        };

        for (const type of ["mouseover", "focusin"]) {
            toastInfo.toast.addEventListener(type, (event) => onInteraction(event, true));
        }
        for (const type of ["mouseout", "focusout"]) {
            toastInfo.toast.addEventListener(type, (event) => onInteraction(event, false));
        }

        // When the toast hides, delete its timer instance
        toastInfo.toast.addEventListener("hidden.bs.toast", () => {
            stopped = true;
            pause();
        });

        start();
    }

    /**
     * @deprecated This will be removed in a future version. Migrate to the new configure method.
     *
     * Shorthand function for quickly setting multiple global toast configurations.
     * @param {number} maxToasts The maximum number of toasts allowed on the page at once.
     * @param {number} placement The toast container's placement on-screen, defaults to top right. This will not affect small screens in portrait.
     * @param {number} theme The toasts' theme, either light or dark. If unset, they will follow OS light/dark preference.
     * @param {boolean} enableTimers Controls whether elapsed time will be displayed in the toast header.
     */
    public static oldConfigure(
        maxToasts: number | null = null,
        placement: number = TOAST_PLACEMENT.TOP_RIGHT,
        theme: number | null = null,
        enableTimers: boolean = true,
    ): void {
        // Cast because configure() has always passed these straight through, null included.
        const configuration = {
            maxToasts: maxToasts,
            placement: placement,
            theme: theme,
            enableTimers: enableTimers ? TOAST_TIMERS.ELAPSED : TOAST_TIMERS.DISABLED,
            // configure() used to apply every option, so oldConfigure() always turned
            // the queue back on. Kept that way now that configure() skips missing options.
            enableQueue: true,
        } as IConfiguration;

        this.configure(configuration);
    }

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
    public static oldCreate(title: string, message: string, status: TOAST_STATUS = 0 as TOAST_STATUS, timeout: number = 0): void {
        const toast: IToastOptions = {
            title: title,
            message: message,
            status: status,
            timeout: timeout,
        };

        this.create(toast);
    }

    /**
     * @deprecated This will be removed in a future version. Migrate to the new enableTimers method.
     *
     * Enables or disables toasts displaying elapsed time since appearing in the header.
     * Timers are enabled by default.
     * @param {boolean} enabled Controls whether elapsed time will be displayed in the toast header.
     */
    public static oldEnableTimers(enabled: boolean): void {
        this.timersEnabled = enabled ? TOAST_TIMERS.ELAPSED : TOAST_TIMERS.DISABLED;
    }
}

/**
 * Turns the classes option into individual class names. classList.add() throws on a
 * name containing a space or an empty one, so "bg-primary text-white" is split up and
 * extra spaces are dropped. A plain string is accepted too, for JavaScript callers.
 */
function splitClasses(classes: string | string[]): string[] {
    const names: string[] = [];
    for (const entry of typeof classes === "string" ? [classes] : classes) {
        // String() because JavaScript callers may pass anything, which classList.add() used
        // to convert to a string without complaint.
        for (const name of String(entry).split(/\s+/)) {
            if (name) names.push(name);
        }
    }
    return names;
}
