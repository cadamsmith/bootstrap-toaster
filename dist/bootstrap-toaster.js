/*!
 * Bootstrap Toaster v5.2.0
 * Copyright (c) 2021 Peyton Gasink
 * Copyright (c) 2026 cadamsmith
 * Distributed under MIT License.
 */
"use strict";
(() => {
  // src/toaster.ts
  var toastContainerEl;
  function toastContainer() {
    if (!toastContainerEl) {
      toastContainerEl = document.createElement("div");
      toastContainerEl.id = "toastContainer";
      toastContainerEl.className = "toast-container position-fixed top-0 end-0";
      toastContainerEl.setAttribute("aria-live", "polite");
    }
    if (!toastContainerEl.parentNode && document.body) {
      document.body.appendChild(toastContainerEl);
    }
    return toastContainerEl;
  }
  var toastTemplateEl;
  function toastTemplate() {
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
  var TOAST_STATUS = /* @__PURE__ */ ((TOAST_STATUS2) => {
    TOAST_STATUS2[TOAST_STATUS2["SUCCESS"] = 1] = "SUCCESS";
    TOAST_STATUS2[TOAST_STATUS2["DANGER"] = 2] = "DANGER";
    TOAST_STATUS2[TOAST_STATUS2["WARNING"] = 3] = "WARNING";
    TOAST_STATUS2[TOAST_STATUS2["INFO"] = 4] = "INFO";
    return TOAST_STATUS2;
  })(TOAST_STATUS || {});
  var TOAST_PLACEMENT = /* @__PURE__ */ ((TOAST_PLACEMENT2) => {
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["TOP_LEFT"] = 1] = "TOP_LEFT";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["TOP_CENTER"] = 2] = "TOP_CENTER";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["TOP_RIGHT"] = 3] = "TOP_RIGHT";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["MIDDLE_LEFT"] = 4] = "MIDDLE_LEFT";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["MIDDLE_CENTER"] = 5] = "MIDDLE_CENTER";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["MIDDLE_RIGHT"] = 6] = "MIDDLE_RIGHT";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["BOTTOM_LEFT"] = 7] = "BOTTOM_LEFT";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["BOTTOM_CENTER"] = 8] = "BOTTOM_CENTER";
    TOAST_PLACEMENT2[TOAST_PLACEMENT2["BOTTOM_RIGHT"] = 9] = "BOTTOM_RIGHT";
    return TOAST_PLACEMENT2;
  })(TOAST_PLACEMENT || {});
  var TOAST_THEME = /* @__PURE__ */ ((TOAST_THEME2) => {
    TOAST_THEME2[TOAST_THEME2["LIGHT"] = 1] = "LIGHT";
    TOAST_THEME2[TOAST_THEME2["DARK"] = 2] = "DARK";
    return TOAST_THEME2;
  })(TOAST_THEME || {});
  var TOAST_TIMERS = /* @__PURE__ */ ((TOAST_TIMERS2) => {
    TOAST_TIMERS2[TOAST_TIMERS2["DISABLED"] = 0] = "DISABLED";
    TOAST_TIMERS2[TOAST_TIMERS2["ELAPSED"] = 1] = "ELAPSED";
    TOAST_TIMERS2[TOAST_TIMERS2["COUNTDOWN"] = 2] = "COUNTDOWN";
    return TOAST_TIMERS2;
  })(TOAST_TIMERS || {});
  var resolveBootstrapToast = () => window.bootstrap.Toast;
  var Toast = class {
    /**
     * Shorthand function for quickly setting multiple global toast configurations.
     * Options left out (or undefined) keep their current setting.
     * @param {IConfiguration} options Object containing the toast options to change.
     */
    static configure(options) {
      if ((options == null ? void 0 : options.maxToasts) !== void 0) this.setMaxCount(options.maxToasts);
      if ((options == null ? void 0 : options.placement) !== void 0) this.setPlacement(options.placement);
      if ((options == null ? void 0 : options.theme) !== void 0) this.setTheme(options.theme);
      if ((options == null ? void 0 : options.enableTimers) !== void 0) this.enableTimers(options.enableTimers);
      if ((options == null ? void 0 : options.enableQueue) !== void 0) this.enableQueue(options.enableQueue);
    }
    /**
     * Sets the maximum number of toasts allowed on the page at once.
     * @param {number} maxToasts Maximum number of toasts allowed on the page at once.
     */
    static setMaxCount(maxToasts) {
      if (maxToasts !== null) {
        if (maxToasts !== void 0 && maxToasts > 0) {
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
    static setPlacement(placement) {
      const container = toastContainer();
      container.className = "toast-container position-fixed";
      switch (placement) {
        case 1 /* TOP_LEFT */:
          container.classList.add("top-0", "start-0");
          break;
        case 2 /* TOP_CENTER */:
          container.classList.add("top-0", "start-50", "translate-middle-x");
          break;
        case 3 /* TOP_RIGHT */:
          container.classList.add("top-0", "end-0");
          break;
        case 4 /* MIDDLE_LEFT */:
          container.classList.add("top-50", "start-0", "translate-middle-y");
          break;
        case 5 /* MIDDLE_CENTER */:
          container.classList.add("top-50", "start-50", "translate-middle");
          break;
        case 6 /* MIDDLE_RIGHT */:
          container.classList.add("top-50", "end-0", "translate-middle-y");
          break;
        case 7 /* BOTTOM_LEFT */:
          container.classList.add("bottom-0", "start-0");
          break;
        case 8 /* BOTTOM_CENTER */:
          container.classList.add("bottom-0", "start-50", "translate-middle-x");
          break;
        case 9 /* BOTTOM_RIGHT */:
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
    static setTheme(theme = null) {
      const template = toastTemplate();
      const header = template.querySelector(".toast-header");
      const close = header.querySelector(".btn-close");
      switch (theme) {
        case 1 /* LIGHT */:
          template.style.backgroundColor = "var(--body-bg-color-light)";
          template.style.color = "var(--text-color-light)";
          header.style.backgroundColor = "var(--header-bg-color-light)";
          header.style.color = "var(--header-color-light)";
          close.style.filter = "unset";
          break;
        case 2 /* DARK */:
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
    static enableTimers(type) {
      this.timersEnabled = type;
    }
    /**
     * Enables or disables toasts queueing after the maximum toast count is reached.
     * Queuing is enabled by default.
     * @param {boolean} enabled Controls whether queue is enabled.
     */
    static enableQueue(enabled = true) {
      this.queueEnabled = enabled;
      if (!enabled) this.queue = [];
    }
    /**
     * Endpoint to generate Bootstrap toasts from a template and insert their HTML onto the page,
     * run timers for each's elapsed time since appearing, and remove them from the
     * DOM after they are hidden. Caps toast count at maxToastCount.
     * @param {IToastOptions} toastOptions Object containing all the desired toast options.
     * @returns {IToastHandle} The toast's element and a way to hide it from code.
     */
    static create(toastOptions) {
      const toastEl = toastTemplate().cloneNode(true);
      const toastTitle = toastEl.querySelector(".toast-title");
      toastTitle.innerText = toastOptions.title;
      const toastBody = toastEl.querySelector(".toast-body");
      if (toastOptions.html === false) {
        toastBody.textContent = toastOptions.message;
      } else {
        toastBody.innerHTML = toastOptions.message;
      }
      if (toastOptions.classes) {
        toastEl.classList.add(...splitClasses(toastOptions.classes));
      }
      if (toastOptions.dismissible === false) {
        toastEl.querySelector(".btn-close").remove();
      }
      this.setStatus(toastEl, toastOptions.status);
      const toastInfo = {
        toast: toastEl,
        timeout: toastOptions.timeout
      };
      const handle = {
        element: toastEl,
        hide: () => this.hideToast(toastInfo)
      };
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
    static hideToast(toastInfo) {
      switch (toastInfo.state) {
        case "queued": {
          const index = this.queue.indexOf(toastInfo);
          if (index !== -1) this.queue.splice(index, 1);
          toastInfo.state = "hidden";
          break;
        }
        case "shown":
          toastInfo.state = "hiding";
          toastInfo.bootstrapToast.hide();
          break;
      }
    }
    /**
     * Sets the status icon and modifies ARIA properties if the context necessitates it
     * @param {HTMLElement} toastEl The HTML of the toast being modified.
     * @param {TOAST_STATUS} status The integer value representing the toast's status.
     */
    static setStatus(toastEl, status) {
      const statusIcon = toastEl.querySelector(".status-icon");
      switch (status) {
        case 1 /* SUCCESS */:
          statusIcon.classList.add("text-success", "bi-check-circle-fill");
          break;
        case 2 /* DANGER */:
          statusIcon.classList.add("text-danger", "bi-x-circle-fill");
          toastEl.setAttribute("role", "alert");
          toastEl.setAttribute("aria-live", "assertive");
          break;
        case 3 /* WARNING */:
          statusIcon.classList.add("text-warning", "bi-exclamation-circle-fill");
          toastEl.setAttribute("role", "alert");
          toastEl.setAttribute("aria-live", "assertive");
          break;
        case 4 /* INFO */:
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
    static render(toastInfo) {
      if (toastInfo.timeout !== void 0 && toastInfo.timeout > 0) {
        toastInfo.toast.setAttribute("data-bs-delay", toastInfo.timeout.toString());
        toastInfo.toast.setAttribute("data-bs-autohide", "true");
      }
      this.renderTimer(toastInfo);
      toastContainer().appendChild(toastInfo.toast);
      const BootstrapToast = resolveBootstrapToast();
      const bsToast = new BootstrapToast(toastInfo.toast);
      toastInfo.state = "shown";
      toastInfo.bootstrapToast = bsToast;
      bsToast.show();
      this.currentToastCount++;
      toastInfo.toast.addEventListener("hidden.bs.toast", () => {
        if (toastInfo.state === "hidden") return;
        toastInfo.state = "hidden";
        toastInfo.toast.remove();
        this.currentToastCount--;
        if (this.queueEnabled && this.queue.length > 0 && this.currentToastCount < this.maxToastCount) {
          const queuedToast = this.queue.shift();
          this.render(queuedToast);
        }
      });
    }
    /**
     * Handles the rendering of the timer in the toast header.
     * @param toastInfo The toast object to be rendered.
     */
    static renderTimer(toastInfo) {
      const timer = toastInfo.toast.querySelector(".timer");
      switch (this.timersEnabled) {
        case 1 /* ELAPSED */: {
          timer.innerText = "just now";
          let minutes = 1;
          const elapsedTimer = setInterval(() => {
            timer.innerText = `${minutes}m ago`;
            minutes++;
          }, 60 * 1e3);
          toastInfo.toast.addEventListener("hidden.bs.toast", () => {
            clearInterval(elapsedTimer);
          });
          break;
        }
        case 2 /* COUNTDOWN */: {
          if (toastInfo.timeout !== void 0 && toastInfo.timeout > 0) {
            this.runCountdown(toastInfo, timer, toastInfo.timeout);
            break;
          }
        }
        // falls through
        default: {
          const toastHeader = toastInfo.toast.querySelector(".toast-header");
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
    static runCountdown(toastInfo, timer, timeout) {
      let endsAt = 0;
      let interval;
      let hasMouse = false;
      let hasKeyboard = false;
      let stopped = false;
      const show = () => {
        const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1e3));
        timer.innerText = `${seconds}s`;
      };
      const start = () => {
        endsAt = Date.now() + timeout;
        show();
        interval = setInterval(show, 1e3);
      };
      const pause = () => {
        clearInterval(interval);
        interval = void 0;
      };
      const onInteraction = (event, isInteracting) => {
        if (event.type === "mouseover" || event.type === "mouseout") hasMouse = isInteracting;
        else hasKeyboard = isInteracting;
        if (isInteracting) {
          pause();
          return;
        }
        const next = event.relatedTarget;
        if (next && toastInfo.toast.contains(next)) return;
        if (hasMouse || hasKeyboard || interval !== void 0 || stopped || toastInfo.state !== "shown") return;
        start();
      };
      for (const type of ["mouseover", "focusin"]) {
        toastInfo.toast.addEventListener(type, (event) => onInteraction(event, true));
      }
      for (const type of ["mouseout", "focusout"]) {
        toastInfo.toast.addEventListener(type, (event) => onInteraction(event, false));
      }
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
    static oldConfigure(maxToasts = null, placement = 3 /* TOP_RIGHT */, theme = null, enableTimers = true) {
      const configuration = {
        maxToasts,
        placement,
        theme,
        enableTimers: enableTimers ? 1 /* ELAPSED */ : 0 /* DISABLED */,
        // configure() used to apply every option, so oldConfigure() always turned
        // the queue back on. Kept that way now that configure() skips missing options.
        enableQueue: true
      };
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
    static oldCreate(title, message, status = 0, timeout = 0) {
      const toast = {
        title,
        message,
        status,
        timeout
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
    static oldEnableTimers(enabled) {
      this.timersEnabled = enabled ? 1 /* ELAPSED */ : 0 /* DISABLED */;
    }
  };
  /** Maximum amount of toasts to be allowed on the page at once. */
  Toast.maxToastCount = 4;
  /** Number of toasts currently rendered on the page. */
  Toast.currentToastCount = 0;
  /** Controls whether toasts will have elapsed or countdown timers. */
  Toast.timersEnabled = 1 /* ELAPSED */;
  /** Controls whether to queue toasts that exceed the maximum toast count. */
  Toast.queueEnabled = true;
  Toast.queue = [];
  function splitClasses(classes) {
    const names = [];
    for (const entry of typeof classes === "string" ? [classes] : classes) {
      for (const name of String(entry).split(/\s+/)) {
        if (name) names.push(name);
      }
    }
    return names;
  }

  // src/browser.ts
  Object.assign(window, { Toast, TOAST_STATUS, TOAST_PLACEMENT, TOAST_THEME, TOAST_TIMERS });
})();
//# sourceMappingURL=bootstrap-toaster.js.map
