/*!DO NOT REMOVE!
 * MDTimePicker 3.1.0 plugin
 * https://dmuy.github.io/MDTimePicker/
 *
 * Author: Dionlee Uy
 * Email: dionleeuy@gmail.com
 */
(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
    typeof define === 'function' && define.amd ? define(factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.mdtimepicker = factory());
})(this, (function () { 'use strict';

    const MDTP_DATA = "_mdtimepicker";
    const DEFAULT_CLASS = ".mdtimepicker-input";
    const HOUR_START_DEG = 120;
    const HOUR_DEG_INCR = 30;
    const MIN_START_DEG = 90;
    const MIN_DEG_INCR = 6;
    const END_DEG = 360;
    const VIEW_ANIM_SPEED = 350;
    const HIDE_ANIM_SPEED = 300;
    const FORMAT_24H = "hh:mm";
    const DEFAULTS = Object.freeze({
      timeFormat: "hh:mm:ss.000",
      format: "h:mm tt",
      theme: "blue",
      darkMode: false,
      hourPadding: false,
      clearBtn: false,
      is24hour: false,
      hourInterval: 1,
      minuteInterval: 1,
      events: {
        ready: null,
        timeChanged: null,
        shown: null,
        hidden: null
      }
    });

    var __getOwnPropSymbols = Object.getOwnPropertySymbols;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __propIsEnum = Object.prototype.propertyIsEnumerable;
    var __objRest = (source, exclude) => {
      var target = {};
      for (var prop in source)
        if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
          target[prop] = source[prop];
      if (source != null && __getOwnPropSymbols)
        for (var prop of __getOwnPropSymbols(source)) {
          if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
            target[prop] = source[prop];
        }
      return target;
    };
    function createElem(tag, attributes, text) {
      const el = document.createElement(tag);
      if (attributes) setAttributes(el, attributes);
      if (text !== void 0) el.textContent = String(text);
      return el;
    }
    function setAttributes(el, attrs) {
      Object.keys(attrs).forEach((name) => {
        const value = attrs[name];
        if (value === null) el.removeAttribute(name);
        else el.setAttribute(name, String(value));
      });
    }
    function toggleClass(el, className, force) {
      if (force) el.classList.add(className);
      else el.classList.remove(className);
    }
    function pad(value) {
      return value < 10 ? `0${value}` : String(value);
    }
    function mergeOptions(...sources) {
      const merged = { events: {} };
      sources.forEach((source) => {
        if (!source) return;
        const _a = source, { events } = _a, rest = __objRest(_a, ["events"]);
        Object.keys(rest).forEach((key) => {
          const value = rest[key];
          if (value !== void 0) merged[key] = value;
        });
        if (events) {
          Object.keys(events).forEach((key) => {
            const name = key;
            if (events[name] !== void 0) merged.events[name] = events[name];
          });
        }
      });
      return merged;
    }
    function triggerChange(el, data) {
      el.dispatchEvent(new Event("change", { bubbles: true }));
      const timeChanged = new CustomEvent("timechanged", { detail: data });
      timeChanged.data = data;
      el.dispatchEvent(timeChanged);
    }

    class Time {
      /**
       * Creates a time object
       * @param hour Hour value (0 - 23)
       * @param minute Minute value (0 - 59)
       */
      constructor(hour, minute) {
        this.hour = hour;
        this.minute = minute;
      }
      setHour(value) {
        this.hour = value;
      }
      /**
       * Returns the hour value
       * @param is12Hour `true` to return the hour in 12-hour clock (1 - 12)
       */
      getHour(is12Hour = false) {
        if (!is12Hour) return this.hour;
        return this.hour === 0 || this.hour === 12 ? 12 : this.hour % 12;
      }
      /** Switches the time to the other period (AM <-> PM) */
      invert() {
        if (this.getPeriod() === "AM") this.setHour(this.hour + 12);
        else this.setHour(this.hour - 12);
      }
      setMinutes(value) {
        this.minute = value;
      }
      getMinutes() {
        return this.minute;
      }
      getPeriod() {
        return this.hour < 12 ? "AM" : "PM";
      }
      /** `true` if both hour and minute are within range */
      isValid() {
        return Number.isInteger(this.hour) && this.hour >= 0 && this.hour < 24 && Number.isInteger(this.minute) && this.minute >= 0 && this.minute < 60;
      }
      /**
       * Formats the time
       * @param format Time format (`h`, `hh`, `mm`, `ss`, `t`, `tt`)
       * @param hourPadding Zero-pads the `h` hour value
       */
      format(format, hourPadding = false) {
        const is24Hour = (format.match(/h/g) || []).length > 1;
        return format.replace(/(hh|h|mm|ss|tt|t)/g, (token) => {
          switch (token) {
            case "h": {
              const hour = this.getHour(true);
              return hourPadding ? pad(hour) : String(hour);
            }
            case "hh":
              return pad(this.hour);
            case "mm":
              return pad(this.minute);
            case "ss":
              return "00";
            case "t":
              return is24Hour ? "" : this.getPeriod().toLowerCase();
            case "tt":
              return is24Hour ? "" : this.getPeriod();
            default:
              return token;
          }
        });
      }
    }
    function parseTime(time, format, hourPadding = false) {
      const is24Hour = (format.match(/h/g) || []).length > 1, tLength = (format.match(/t/g) || []).length, fH = format.indexOf("h"), lH = format.lastIndexOf("h");
      let hour;
      if (hourPadding || is24Hour) {
        hour = time.slice(fH, fH + 2).replace(/\D+$/, "");
      } else {
        const prev = format.substring(fH - 1, fH), next = format.substring(lH + 1, lH + 2);
        if (lH === format.length - 1) {
          hour = time.substring(time.indexOf(prev, fH - 1) + 1);
        } else if (fH === 0) {
          hour = time.substring(0, time.indexOf(next, fH));
        } else {
          hour = time.substring(time.indexOf(prev, fH - 1) + 1, time.indexOf(next, fH + 1));
        }
      }
      const resolved = format.replace(/(hh|h)/g, hour), fM = resolved.indexOf("m"), lM = resolved.lastIndexOf("m"), fT = resolved.indexOf("t");
      let min;
      if (lM === resolved.length - 1) {
        min = time.substring(time.indexOf(resolved.substring(fM - 1, fM), fM - 1) + 1);
      } else if (fM === 0) {
        min = time.substring(0, 2);
      } else {
        min = time.slice(fM, fM + 2);
      }
      const hourValue = parseInt(hour, 10);
      let period;
      if (is24Hour) period = hourValue > 11 ? "pm" : "am";
      else period = fT < 0 || tLength === 0 ? "" : time.slice(fT, fT + 2);
      const isPm = period.toLowerCase() === "pm", result = new Time(hourValue, parseInt(min, 10));
      if (!is24Hour && tLength > 0 && (isPm && hourValue < 12 || !isPm && hourValue === 12)) result.invert();
      return result;
    }

    class MDTimePicker {
      /**
       * Creates a time picker object
       * @param el Input element
       * @param config Time picker configurations
       */
      constructor(el, config) {
        /** `true` while the time picker is shown */
        this.visible = false;
        /** Current clock view */
        this.activeView = "hours";
        /** Committed time value */
        this.time = new Time(0, 0);
        /** Time currently selected in the UI (committed on Ok) */
        this.selected = new Time(0, 0);
        /** Hours between selectable hours */
        this.hourInterval = 1;
        /** Minutes between selectable minutes */
        this.minuteInterval = 1;
        /** Time ranges in minutes since midnight */
        this.ranges = [];
        /** Time picker elements */
        this.timepicker = {
          overlay: createElem("div", { class: "mdtimepicker hidden" }),
          wrapper: createElem("div", { class: "mdtp__wrapper", tabindex: 0 }),
          timeHolder: {
            wrapper: createElem("section", { class: "mdtp__time_holder" }),
            headline: createElem("div", { class: "mdtp__headline" }, "Select time"),
            hour: createElem("span", { class: "mdtp__time_h" }, "12"),
            dots: createElem("span", { class: "mdtp__timedots" }, ":"),
            minute: createElem("span", { class: "mdtp__time_m" }, "00"),
            am_pm: createElem("div", { class: "mdtp__ampm" }),
            am: createElem("span", { class: "mdtp__am" }, "AM"),
            pm: createElem("span", { class: "mdtp__pm" }, "PM")
          },
          clockHolder: {
            wrapper: createElem("section", { class: "mdtp__clock_holder" }),
            clock: {
              wrapper: createElem("div", { class: "mdtp__clock" }),
              dot: createElem("span", { class: "mdtp__clock_dot" }),
              hours: createElem("div", { class: "mdtp__hour_holder" }),
              minutes: createElem("div", { class: "mdtp__minute_holder" })
            },
            buttonsHolder: {
              wrapper: createElem("div", { class: "mdtp__buttons" }),
              btnClear: createElem("span", { class: "mdtp__button clear-btn" }, "Clear"),
              btnOk: createElem("span", { class: "mdtp__button ok" }, "OK"),
              btnCancel: createElem("span", { class: "mdtp__button cancel" }, "Cancel")
            }
          }
        };
        /** System color scheme query, watched while `darkMode` is `'auto'` */
        this.darkQuery = null;
        this.onSchemeChange = (e) => {
          toggleClass(this.timepicker.wrapper, "mdtp--dark", e.matches);
        };
        /** Hour digits with their clockwise angle from 12 o'clock, used to map pointer positions */
        this.hourPositions = [];
        /** Pointer currently dragging the clock hand */
        this.dragPointer = null;
        /** `true` once the current pointer gesture has selected a value */
        this.dragSelected = false;
        this.onInputClick = () => {
          this.show();
        };
        this.onInputKeydown = (e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          this.show();
        };
        const picker = this.timepicker;
        this.input = el;
        this.config = config;
        this.setTimeRanges(config.timeRanges);
        this.setHourInterval(config.hourInterval);
        this.setMinuteInterval(config.minuteInterval);
        this.wasReadOnly = el.readOnly;
        this.input.readOnly = true;
        this.setMinTime(this.input.dataset.mintime || this.config.minTime);
        this.setMaxTime(this.input.dataset.maxtime || this.config.maxTime);
        document.body.appendChild(this.setup());
        picker.overlay.addEventListener("click", () => this.hide());
        picker.wrapper.addEventListener("click", (e) => e.stopPropagation());
        picker.wrapper.addEventListener("keydown", (e) => {
          if (e.key === "Escape") this.hide();
        });
        picker.timeHolder.am.addEventListener("click", () => {
          if (this.selected.getPeriod() !== "AM") this.setPeriod("am");
        });
        picker.timeHolder.pm.addEventListener("click", () => {
          if (this.selected.getPeriod() !== "PM") this.setPeriod("pm");
        });
        picker.timeHolder.hour.addEventListener("click", () => {
          if (this.activeView !== "hours") this.switchView("hours");
        });
        picker.timeHolder.minute.addEventListener("click", () => {
          if (this.activeView !== "minutes") this.switchView("minutes");
        });
        picker.clockHolder.buttonsHolder.btnOk.addEventListener("click", () => {
          const selected = this.selected;
          if (this.isInputDisabled()) return this.hide();
          if (this.isDisabled(selected.getHour(), selected.getMinutes(), false)) return this.updateOk();
          this.setValue(selected);
          const formatted = this.getFormattedTime();
          this.triggerChange({ time: formatted.time, value: formatted.value });
          this.hide();
        });
        picker.clockHolder.buttonsHolder.btnCancel.addEventListener("click", () => this.hide());
        if (this.config.clearBtn) {
          picker.clockHolder.buttonsHolder.btnClear.addEventListener("click", () => {
            if (this.isInputDisabled()) return this.hide();
            this.input.value = "";
            setAttributes(this.input, { value: "", "data-time": null });
            this.triggerChange({ time: null, value: "" });
            this.hide();
          });
        }
        this.input.addEventListener("keydown", this.onInputKeydown);
        this.input.addEventListener("click", this.onInputClick);
        const initial = this.input.value !== "" ? this.parseTime(this.input.value) : null;
        if (initial && initial.isValid()) this.setValue(initial);
        else this.time = this.getDefaultTime();
        this.resetSelected();
        this.switchView(this.activeView);
        this.emit("ready");
      }
      /**
       * Sets the hour value of the selected time
       * @param hour Hour value (0 - 23)
       */
      setHour(hour) {
        if (hour === void 0) throw new Error("Expecting a value.");
        const is12Hour = !this.config.is24hour;
        this.selected.setHour(hour);
        const selectedH = this.selected.getHour(is12Hour);
        this.timepicker.timeHolder.hour.textContent = pad(selectedH);
        this.timepicker.clockHolder.clock.hours.querySelectorAll(".mdtp__digit").forEach((div) => {
          toggleClass(div, "active", Number(div.dataset.hour) === selectedH);
        });
        this.updateOk();
      }
      /**
       * Sets the minute value of the selected time
       * @param minute Minute value (0 - 59)
       */
      setMinute(minute) {
        if (minute === void 0) throw new Error("Expecting a value.");
        const value = Number(minute);
        this.selected.setMinutes(value);
        this.timepicker.timeHolder.minute.textContent = pad(value);
        this.timepicker.clockHolder.clock.minutes.querySelectorAll(".mdtp__digit").forEach((div) => {
          toggleClass(div, "active", Number(div.dataset.minute) === value);
        });
        this.updateOk();
      }
      /**
       * Sets the time period of the selected time
       * @param period Period value (`am`/`pm`, case-insensitive)
       */
      setPeriod(period) {
        if (period === void 0) throw new Error("Expecting a value.");
        if (this.selected.getPeriod() !== period.toUpperCase()) this.selected.invert();
        const selectedPeriod = this.selected.getPeriod();
        this.setDisabled(this.activeView);
        toggleClass(this.timepicker.timeHolder.am, "active", selectedPeriod === "AM");
        toggleClass(this.timepicker.timeHolder.pm, "active", selectedPeriod === "PM");
      }
      /**
       * Sets the value of the time picker
       * @param value Time string (in `format`) or Time object
       */
      setValue(value) {
        if (value === void 0) throw new Error("Expecting a value.");
        const time = typeof value === "string" ? this.parseTime(value) : value;
        if (!time.isValid()) throw new Error(`Invalid time value: ${String(value)}`);
        this.time = new Time(time.hour, time.minute);
        const formatted = this.getFormattedTime();
        this.input.value = formatted.value;
        setAttributes(this.input, { value: formatted.value, "data-time": formatted.time });
      }
      /**
       * Sets the minimum time constraint
       * @param time Minimum time (in `format`), `'now'`, or `null` to remove
       */
      setMinTime(time) {
        this.minTime = time;
        this.setDisabled(this.activeView);
      }
      /**
       * Sets the maximum time constraint
       * @param time Maximum time (in `format`), `'now'`, or `null` to remove
       */
      setMaxTime(time) {
        this.maxTime = time;
        this.setDisabled(this.activeView);
      }
      /**
       * Sets the enabled and disabled time ranges, replacing the current ones
       * @param ranges Time ranges (in `format`), or `null` to remove
       */
      setTimeRanges(ranges) {
        const toMinutes = (value) => {
          const time = this.parseTime(value);
          if (!time.isValid()) throw new Error(`Invalid time in timeRanges: ${value}`);
          return time.hour * 60 + time.minute;
        };
        this.ranges = (ranges || []).map(({ from, to, enabled = true }) => ({ from: toMinutes(from), to: toMinutes(to), enabled }));
        this.setDisabled(this.activeView);
      }
      /**
       * Sets the hours between selectable hours
       * @param interval Whole number of at least 1
       */
      setHourInterval(interval) {
        if (!Number.isInteger(interval) || interval < 1) throw new Error("hourInterval must be a whole number of at least 1.");
        this.hourInterval = interval;
        this.setDisabled(this.activeView);
      }
      /**
       * Sets the minutes between selectable minutes
       * @param interval Whole number of at least 1
       */
      setMinuteInterval(interval) {
        if (!Number.isInteger(interval) || interval < 1) throw new Error("minuteInterval must be a whole number of at least 1.");
        this.minuteInterval = interval;
        this.setDisabled(this.activeView);
      }
      /**
       * Determines if the given time is disabled
       * @param hour Hour value
       * @param minute Minute value
       * @param renderMode `true` if called upon rendering; `false` otherwise
       */
      isDisabled(hour, minute, renderMode) {
        const { hourInterval, minuteInterval } = this;
        if (renderMode && this.activeView === "hours") {
          for (let m = 0; m < 60; m += minuteInterval) {
            if (!this.isDisabled(hour, m, false)) return false;
          }
          return true;
        }
        if (hour % hourInterval !== 0 || minute % minuteInterval !== 0) return true;
        const time = hour * 60 + minute;
        const toMinutes = (constraint) => {
          if (!constraint) return null;
          const t = constraint === "now" ? this.getSystemTime() : this.parseTime(constraint);
          return t.isValid() ? t.hour * 60 + t.minute : null;
        };
        const min = toMinutes(this.minTime), max = toMinutes(this.maxTime);
        if (min !== null && time < min || max !== null && time > max) return true;
        const matches = this.ranges.filter(({ from, to }) => from <= to ? time >= from && time <= to : time >= from || time <= to);
        return matches.some((range) => !range.enabled) || matches.length === 0 && this.ranges.some((range) => range.enabled);
      }
      /**
       * Resets the selected time to the committed time value
       */
      resetSelected() {
        this.setHour(this.time.hour);
        this.setMinute(this.time.minute);
        this.setPeriod(this.time.getPeriod());
      }
      /**
       * Returns the committed time formatted with `timeFormat` (`time`) and `format` (`value`)
       */
      getFormattedTime() {
        return {
          time: this.time.format(this.config.timeFormat, false),
          value: this.time.format(this.config.format, this.config.hourPadding)
        };
      }
      /**
       * Returns the current client (system) time
       */
      getSystemTime() {
        const now = /* @__PURE__ */ new Date();
        return new Time(now.getHours(), now.getMinutes());
      }
      /**
       * Returns the time an empty input opens with: the first selectable time from now on, continuing past midnight
       */
      getDefaultTime() {
        const now = this.getSystemTime();
        for (let i = 0; i < 1440; i++) {
          const minutes = (now.hour * 60 + now.minute + i) % 1440, time = new Time(Math.floor(minutes / 60), minutes % 60);
          if (!this.isDisabled(time.hour, time.minute, false)) return time;
        }
        return now;
      }
      /**
       * Parses the given time string into a Time object
       * @param time Time value
       * @param format Time format; defaults to the `format` configuration
       */
      parseTime(time, format = this.config.format) {
        return parseTime(time, format, this.config.hourPadding);
      }
      /**
       * Shows the time picker
       */
      show() {
        if (this.isInputDisabled()) return;
        if (this.input.value === "") this.time = this.getDefaultTime();
        this.resetSelected();
        const { overlay, wrapper } = this.timepicker;
        document.body.setAttribute("mdtimepicker-display", "on");
        wrapper.classList.add("animate");
        overlay.classList.remove("hidden");
        overlay.classList.add("animate");
        clearTimeout(this.visibilityTimeout);
        this.visibilityTimeout = setTimeout(() => {
          overlay.classList.remove("animate");
          wrapper.classList.remove("animate");
          wrapper.focus();
          this.visible = true;
          this.input.blur();
          this.emit("shown");
        }, 10);
      }
      /**
       * Hides the time picker
       */
      hide() {
        const { overlay, wrapper } = this.timepicker;
        if (overlay.classList.contains("hidden")) return;
        overlay.classList.add("animate");
        wrapper.classList.add("animate");
        clearTimeout(this.visibilityTimeout);
        this.visibilityTimeout = setTimeout(() => {
          this.switchView("hours");
          overlay.classList.add("hidden");
          overlay.classList.remove("animate");
          wrapper.classList.remove("animate");
          document.body.removeAttribute("mdtimepicker-display");
          this.visible = false;
          this.input.focus();
          this.emit("hidden");
        }, HIDE_ANIM_SPEED);
      }
      /**
       * Removes the time picker and restores the input element
       */
      destroy() {
        var _a;
        clearTimeout(this.hTimeout);
        clearTimeout(this.mTimeout);
        clearTimeout(this.visibilityTimeout);
        if (!this.timepicker.overlay.classList.contains("hidden"))
          document.body.removeAttribute("mdtimepicker-display");
        this.input.readOnly = this.wasReadOnly;
        this.input.removeEventListener("click", this.onInputClick);
        this.input.removeEventListener("keydown", this.onInputKeydown);
        this.timepicker.overlay.remove();
        (_a = this.darkQuery) == null ? void 0 : _a.removeEventListener("change", this.onSchemeChange);
        this.darkQuery = null;
        delete this.input[MDTP_DATA];
      }
      /**
       * Builds the time picker elements
       */
      setup() {
        const picker = this.timepicker, wrapper = picker.wrapper, time = picker.timeHolder, clock = picker.clockHolder, is24hour = this.config.is24hour;
        time.wrapper.append(time.headline, time.hour, time.dots, time.minute);
        if (!is24hour) {
          time.am_pm.append(time.am, time.pm);
          time.wrapper.appendChild(time.am_pm);
        }
        wrapper.appendChild(time.wrapper);
        const hours = is24hour ? 24 : 12;
        for (let i = 0; i < hours; i++) {
          const value = i + 1, deg = (HOUR_START_DEG + i * HOUR_DEG_INCR) % END_DEG - (is24hour && value < 13 ? 15 : 0), is24 = value === 24, hour = createElem("div", { class: `mdtp__digit rotate-${deg}`, "data-hour": is24 ? 0 : value }), hourInner = createElem("span", null, is24 ? "00" : value);
          hour.appendChild(hourInner);
          if (is24hour && value < 13) hour.classList.add("inner--digit");
          this.hourPositions.push({
            digit: is24 ? 0 : value,
            angle: (deg - 90 + END_DEG) % END_DEG,
            inner: is24hour && value < 13
          });
          clock.clock.hours.appendChild(hour);
        }
        for (let i = 0; i < 60; i++) {
          const deg = (MIN_START_DEG + i * MIN_DEG_INCR) % END_DEG, minute = createElem("div", { class: `mdtp__digit rotate-${deg}`, "data-minute": i }), minuteInner = createElem("span");
          minute.appendChild(minuteInner);
          if (i % 5 === 0) {
            minute.classList.add("marker");
            minuteInner.textContent = pad(i);
          }
          clock.clock.minutes.appendChild(minute);
        }
        this.bindClockPointer();
        clock.clock.wrapper.append(clock.clock.dot, clock.clock.hours, clock.clock.minutes);
        clock.wrapper.appendChild(clock.clock.wrapper);
        if (this.config.clearBtn) clock.buttonsHolder.wrapper.appendChild(clock.buttonsHolder.btnClear);
        clock.buttonsHolder.wrapper.append(clock.buttonsHolder.btnCancel, clock.buttonsHolder.btnOk);
        clock.wrapper.appendChild(clock.buttonsHolder.wrapper);
        wrapper.appendChild(clock.wrapper);
        wrapper.dataset.theme = this.input.dataset.theme || this.config.theme;
        this.setupDarkMode();
        picker.overlay.appendChild(wrapper);
        return picker.overlay;
      }
      /**
       * Applies dark mode; with `'auto'`, follows the system color scheme as it changes
       */
      setupDarkMode() {
        const attr = this.input.dataset.darkMode, mode = attr === void 0 ? this.config.darkMode : attr === "auto" ? "auto" : attr !== "false";
        if (mode !== "auto") return toggleClass(this.timepicker.wrapper, "mdtp--dark", mode);
        if (typeof window.matchMedia !== "function") return;
        this.darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
        toggleClass(this.timepicker.wrapper, "mdtp--dark", this.darkQuery.matches);
        this.darkQuery.addEventListener("change", this.onSchemeChange);
      }
      /**
       * Greys out OK while the selected time is disabled
       */
      updateOk() {
        toggleClass(
          this.timepicker.clockHolder.buttonsHolder.btnOk,
          "button--disabled",
          this.isDisabled(this.selected.hour, this.selected.minute, false)
        );
      }
      /**
       * Sets the disabled digits of the clock, and the OK button
       * @param view View name
       */
      setDisabled(view) {
        const clock = this.timepicker.clockHolder.clock;
        if (view === "hours") {
          clock.hours.querySelectorAll(".mdtp__digit").forEach((hour) => {
            const time = new Time(Number(hour.dataset.hour), 0);
            if (!this.config.is24hour && this.selected.getPeriod() !== time.getPeriod()) time.invert();
            toggleClass(hour, "digit--disabled", this.isDisabled(time.getHour(), 0, true));
          });
        } else {
          clock.minutes.querySelectorAll(".mdtp__digit").forEach((minute) => {
            const value = Number(minute.dataset.minute);
            toggleClass(minute, "digit--skipped", value % this.minuteInterval !== 0);
            toggleClass(minute, "digit--disabled", this.isDisabled(this.selected.getHour(), value, true));
          });
        }
        this.updateOk();
      }
      /**
       * Switches the time picker view (screen)
       * @param view View name
       */
      switchView(view) {
        const { timeHolder, clockHolder } = this.timepicker, { hours, minutes } = clockHolder.clock;
        this.activeView = view;
        this.setDisabled(view);
        toggleClass(timeHolder.hour, "active", view === "hours");
        toggleClass(timeHolder.minute, "active", view === "minutes");
        hours.classList.add("animate");
        if (view === "hours") hours.classList.remove("hidden");
        clearTimeout(this.hTimeout);
        this.hTimeout = setTimeout(() => {
          if (view !== "hours") hours.classList.add("hidden");
          hours.classList.remove("animate");
        }, view === "hours" ? 20 : VIEW_ANIM_SPEED);
        minutes.classList.add("animate");
        if (view === "minutes") minutes.classList.remove("hidden");
        clearTimeout(this.mTimeout);
        this.mTimeout = setTimeout(() => {
          if (view !== "minutes") minutes.classList.add("hidden");
          minutes.classList.remove("animate");
        }, view === "minutes" ? 20 : VIEW_ANIM_SPEED);
      }
      /**
       * Triggers the change events on the input element and the `timeChanged` callback
       * @param data Event data
       */
      triggerChange(data) {
        var _a;
        triggerChange(this.input, data);
        (_a = this.config.events.timeChanged) == null ? void 0 : _a.call(this, data, this);
      }
      /**
       * Lets the user press, or press and drag, anywhere on the clock face to move the hand;
       * the hours view switches to minutes when the pointer is released, as a click on an hour does
       */
      bindClockPointer() {
        const face = this.timepicker.clockHolder.clock.wrapper;
        face.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 || this.dragPointer !== null) return;
          e.preventDefault();
          this.dragPointer = e.pointerId;
          this.dragSelected = false;
          face.classList.add("dragging");
          if (typeof face.setPointerCapture === "function" && e.pointerId !== void 0) {
            try {
              face.setPointerCapture(e.pointerId);
            } catch (e2) {
            }
          }
          this.selectAt(e);
        });
        face.addEventListener("pointermove", (e) => {
          if (e.pointerId === this.dragPointer) this.selectAt(e);
        });
        face.addEventListener("pointerup", (e) => {
          if (e.pointerId !== this.dragPointer) return;
          this.selectAt(e);
          this.endDrag();
          if (this.activeView === "hours" && this.dragSelected) this.switchView("minutes");
        });
        face.addEventListener("pointercancel", (e) => {
          if (e.pointerId === this.dragPointer) this.endDrag();
        });
      }
      endDrag() {
        this.dragPointer = null;
        this.timepicker.clockHolder.clock.wrapper.classList.remove("dragging");
      }
      /**
       * Selects the hour or minute under the pointer; disabled values are skipped so the hand stays on the last valid one
       * @param e Pointer event
       */
      selectAt(e) {
        const rect = this.timepicker.clockHolder.clock.wrapper.getBoundingClientRect(), dx = e.clientX - (rect.left + rect.width / 2), dy = e.clientY - (rect.top + rect.height / 2), distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < rect.width * 0.05) return;
        const angle = (Math.atan2(dx, -dy) * 180 / Math.PI + END_DEG) % END_DEG;
        if (this.activeView === "hours") {
          const inner = this.config.is24hour && distance < rect.width * 0.43 - 28, digit = this.nearestHourDigit(angle, inner);
          if (digit === null) return;
          const hour = this.toHourValue(digit);
          if (this.isDisabled(hour, 0, true)) return;
          if (hour !== this.selected.hour) this.setHour(hour);
        } else {
          const interval = this.minuteInterval, nearest = Math.round(angle / MIN_DEG_INCR / interval) * interval, minute = nearest < 60 ? nearest : 0;
          if (this.isDisabled(this.selected.getHour(), minute, true)) return;
          if (minute !== this.selected.minute) this.setMinute(minute);
        }
        this.dragSelected = true;
      }
      /**
       * Returns the hour digit closest to the given angle
       * @param angle Clockwise angle from 12 o'clock
       * @param inner `true` to look in the inner (24-hour) ring
       */
      nearestHourDigit(angle, inner) {
        let nearest = null, best = Infinity;
        this.hourPositions.forEach((position) => {
          if (position.inner !== inner) return;
          const diff = Math.abs(position.angle - angle), gap = Math.min(diff, END_DEG - diff);
          if (gap < best) {
            best = gap;
            nearest = position.digit;
          }
        });
        return nearest;
      }
      /**
       * Converts a clock digit to a 0 - 23 hour, using the selected period in 12-hour mode
       * @param digit Hour digit as shown on the clock
       */
      toHourValue(digit) {
        if (this.config.is24hour) return digit;
        const period = this.selected.getPeriod();
        return (digit + (period === "PM" && digit < 12 || period === "AM" && digit === 12 ? 12 : 0)) % 24;
      }
      /**
       * `true` if the input is disabled, directly or through a disabled `<fieldset>`
       */
      isInputDisabled() {
        return this.input.disabled || this.input.matches(":disabled");
      }
      /**
       * Calls a lifecycle callback
       * @param name Callback name
       */
      emit(name) {
        var _a;
        (_a = this.config.events[name]) == null ? void 0 : _a.call(this, this);
      }
    }

    const METHODS = [
      "setValue",
      "setMinTime",
      "setMaxTime",
      "setTimeRanges",
      "setHourInterval",
      "setMinuteInterval",
      "setHour",
      "setMinute",
      "setPeriod",
      "resetSelected",
      "show",
      "hide",
      "destroy"
    ];
    let globalOptions = {};
    function isMethod(value) {
      return typeof value === "string" && METHODS.indexOf(value) >= 0;
    }
    function isElementList(value) {
      return Array.isArray(value) || typeof NodeList !== "undefined" && value instanceof NodeList || typeof HTMLCollection !== "undefined" && value instanceof HTMLCollection;
    }
    function isElement(value) {
      return typeof Element !== "undefined" && value instanceof Element;
    }
    function resolveConfig(options) {
      const config = mergeOptions(DEFAULTS, globalOptions, options);
      const hasFormat = options && options.format !== void 0 || globalOptions.format !== void 0;
      if (config.is24hour && !hasFormat) config.format = FORMAT_24H;
      return config;
    }
    function mdtimepicker(...args) {
      const [arg0, arg1] = args, arg0IsList = isElementList(arg0), arg0IsElem = isElement(arg0), hasTarget = typeof arg0 === "string" || arg0IsList || arg0IsElem;
      let inputs;
      if (typeof arg0 === "string") inputs = document.querySelectorAll(arg0);
      else if (arg0IsList) inputs = arg0;
      else if (arg0IsElem) inputs = [arg0];
      else inputs = document.querySelectorAll(DEFAULT_CLASS);
      const options = !hasTarget && arg0 && typeof arg0 === "object" ? arg0 : hasTarget && arg1 && typeof arg1 === "object" ? arg1 : void 0;
      const method = hasTarget && typeof arg1 === "string" ? arg1 : null;
      if (method !== null && !isMethod(method))
        throw new Error(`mdtimepicker: unknown method "${method}".`);
      Array.from(inputs).forEach((el) => {
        const host = el;
        let picker = host[MDTP_DATA];
        if (!picker) {
          if (method === "destroy") return;
          picker = host[MDTP_DATA] = new MDTimePicker(host, resolveConfig(options));
        }
        if (method !== null) {
          picker[method].apply(picker, args.slice(2));
        }
      });
    }
    mdtimepicker.defaults = function(options) {
      globalOptions = mergeOptions(options);
    };

    return mdtimepicker;

}));
