import { MDTP_DATA } from './vars.js';
import { Time } from './time.js';
import type { Period, TimePickerConfig, TimePickerView, TimeRange } from './types.js';
/** Input element that holds a time picker instance */
export interface PickerHost extends HTMLInputElement {
    [MDTP_DATA]?: MDTimePicker;
}
/**
 * Time picker class
 */
export declare class MDTimePicker {
    /** `true` while the time picker is shown */
    visible: boolean;
    /** Current clock view */
    activeView: TimePickerView;
    /** Input element the time picker is attached to */
    readonly input: PickerHost;
    /** Resolved configuration */
    readonly config: TimePickerConfig;
    /** Committed time value */
    time: Time;
    /** Time currently selected in the UI (committed on Ok) */
    selected: Time;
    /** Minimum time constraint */
    minTime?: string | null;
    /** Maximum time constraint */
    maxTime?: string | null;
    /** Hours between selectable hours */
    hourInterval: number;
    /** Minutes between selectable minutes */
    minuteInterval: number;
    /** Time ranges in minutes since midnight */
    private ranges;
    /** Time picker elements */
    readonly timepicker: {
        overlay: HTMLDivElement;
        wrapper: HTMLDivElement;
        timeHolder: {
            wrapper: HTMLElement;
            headline: HTMLDivElement;
            hour: HTMLSpanElement;
            dots: HTMLSpanElement;
            minute: HTMLSpanElement;
            am_pm: HTMLDivElement;
            am: HTMLSpanElement;
            pm: HTMLSpanElement;
        };
        clockHolder: {
            wrapper: HTMLElement;
            clock: {
                wrapper: HTMLDivElement;
                dot: HTMLSpanElement;
                hours: HTMLDivElement;
                minutes: HTMLDivElement;
            };
            buttonsHolder: {
                wrapper: HTMLDivElement;
                btnClear: HTMLSpanElement;
                btnOk: HTMLSpanElement;
                btnCancel: HTMLSpanElement;
            };
        };
    };
    private hTimeout;
    private mTimeout;
    private visibilityTimeout;
    private readonly wasReadOnly;
    /** System color scheme query, watched while `darkMode` is `'auto'` */
    private darkQuery;
    private readonly onSchemeChange;
    /** Hour digits with their clockwise angle from 12 o'clock, used to map pointer positions */
    private readonly hourPositions;
    /** Pointer currently dragging the clock hand */
    private dragPointer;
    /** `true` once the current pointer gesture has selected a value */
    private dragSelected;
    private readonly onInputClick;
    private readonly onInputKeydown;
    /**
     * Creates a time picker object
     * @param el Input element
     * @param config Time picker configurations
     */
    constructor(el: HTMLInputElement, config: TimePickerConfig);
    /**
     * Sets the hour value of the selected time
     * @param hour Hour value (0 - 23)
     */
    setHour(hour: number): void;
    /**
     * Sets the minute value of the selected time
     * @param minute Minute value (0 - 59)
     */
    setMinute(minute: number): void;
    /**
     * Sets the time period of the selected time
     * @param period Period value (`am`/`pm`, case-insensitive)
     */
    setPeriod(period: Period | Lowercase<Period>): void;
    /**
     * Sets the value of the time picker
     * @param value Time string (in `format`) or Time object
     */
    setValue(value: string | Time): void;
    /**
     * Sets the minimum time constraint
     * @param time Minimum time (in `format`), `'now'`, or `null` to remove
     */
    setMinTime(time: string | null | undefined): void;
    /**
     * Sets the maximum time constraint
     * @param time Maximum time (in `format`), `'now'`, or `null` to remove
     */
    setMaxTime(time: string | null | undefined): void;
    /**
     * Sets the enabled and disabled time ranges, replacing the current ones
     * @param ranges Time ranges (in `format`), or `null` to remove
     */
    setTimeRanges(ranges: TimeRange[] | null | undefined): void;
    /**
     * Sets the hours between selectable hours
     * @param interval Whole number of at least 1
     */
    setHourInterval(interval: number): void;
    /**
     * Sets the minutes between selectable minutes
     * @param interval Whole number of at least 1
     */
    setMinuteInterval(interval: number): void;
    /**
     * Determines if the given time is disabled
     * @param hour Hour value
     * @param minute Minute value
     * @param renderMode `true` if called upon rendering; `false` otherwise
     */
    isDisabled(hour: number, minute: number, renderMode: boolean): boolean;
    /**
     * Resets the selected time to the committed time value
     */
    resetSelected(): void;
    /**
     * Returns the committed time formatted with `timeFormat` (`time`) and `format` (`value`)
     */
    getFormattedTime(): {
        time: string;
        value: string;
    };
    /**
     * Returns the current client (system) time
     */
    getSystemTime(): Time;
    /**
     * Returns the time an empty input opens with: the first selectable time from now on, continuing past midnight
     */
    private getDefaultTime;
    /**
     * Parses the given time string into a Time object
     * @param time Time value
     * @param format Time format; defaults to the `format` configuration
     */
    parseTime(time: string, format?: string): Time;
    /**
     * Shows the time picker
     */
    show(): void;
    /**
     * Hides the time picker
     */
    hide(): void;
    /**
     * Removes the time picker and restores the input element
     */
    destroy(): void;
    /**
     * Builds the time picker elements
     */
    private setup;
    /**
     * Applies dark mode; with `'auto'`, follows the system color scheme as it changes
     */
    private setupDarkMode;
    /**
     * Greys out OK while the selected time is disabled
     */
    private updateOk;
    /**
     * Sets the disabled digits of the clock, and the OK button
     * @param view View name
     */
    private setDisabled;
    /**
     * Switches the time picker view (screen)
     * @param view View name
     */
    private switchView;
    /**
     * Triggers the change events on the input element and the `timeChanged` callback
     * @param data Event data
     */
    private triggerChange;
    /**
     * Lets the user press, or press and drag, anywhere on the clock face to move the hand;
     * the hours view switches to minutes when the pointer is released, as a click on an hour does
     */
    private bindClockPointer;
    private endDrag;
    /**
     * Selects the hour or minute under the pointer; disabled values are skipped so the hand stays on the last valid one
     * @param e Pointer event
     */
    private selectAt;
    /**
     * Returns the hour digit closest to the given angle
     * @param angle Clockwise angle from 12 o'clock
     * @param inner `true` to look in the inner (24-hour) ring
     */
    private nearestHourDigit;
    /**
     * Converts a clock digit to a 0 - 23 hour, using the selected period in 12-hour mode
     * @param digit Hour digit as shown on the clock
     */
    private toHourValue;
    /**
     * `true` if the input is disabled, directly or through a disabled `<fieldset>`
     */
    private isInputDisabled;
    /**
     * Calls a lifecycle callback
     * @param name Callback name
     */
    private emit;
}
