import type { MDTimePicker } from './picker.js'

/** Clock view of the time picker */
export type TimePickerView = 'hours' | 'minutes'

/** Time period */
export type Period = 'AM' | 'PM'

/** Data passed to `timeChanged` callbacks and attached to the `timechanged` event */
export interface TimeChangedData {
    /** Time value formatted with `timeFormat`; `null` when the value was cleared */
    time: string | null
    /** Display value formatted with `format`; empty when the value was cleared */
    value: string
}

/** Callback functions */
export interface TimePickerEvents {
    /** Called once the time picker is initialized */
    ready?: ((this: MDTimePicker, picker: MDTimePicker) => void) | null
    /** Called when the time is changed via the Ok or Clear button */
    timeChanged?: ((this: MDTimePicker, data: TimeChangedData, picker: MDTimePicker) => void) | null
    /** Called after the time picker is shown */
    shown?: ((this: MDTimePicker, picker: MDTimePicker) => void) | null
    /** Called after the time picker is hidden */
    hidden?: ((this: MDTimePicker, picker: MDTimePicker) => void) | null
}

/** Resolved time picker configuration */
export interface TimePickerConfig {
    /** Format of the time value (`data-time` attribute) */
    timeFormat: string
    /** Format of the input value */
    format: string
    /** Theme of the time picker */
    theme: string
    /**
     * Uses the dark variant of the theme; `'auto'` follows the system setting (`prefers-color-scheme`).
     * The `data-dark-mode` attribute takes precedence
     */
    darkMode: boolean | 'auto'
    /** Zero-pads hour values below 10 in the display value; 24-hour formats are always padded */
    hourPadding: boolean
    /** Shows the Clear button */
    clearBtn: boolean
    /** Uses the 24-hour clock in the UI; `format` defaults to `hh:mm` if not specified */
    is24hour: boolean
    /** Minimum selectable time (in `format`), or `'now'`; the `data-mintime` attribute takes precedence */
    minTime?: string | null
    /** Maximum selectable time (in `format`), or `'now'`; the `data-maxtime` attribute takes precedence */
    maxTime?: string | null
    /** Callback functions */
    events: TimePickerEvents
}

/** Options accepted by `mdtimepicker()` and `mdtimepicker.defaults()` */
export type TimePickerOptions = Partial<Omit<TimePickerConfig, 'events'>> & {
    events?: TimePickerEvents
}

/** Methods that can be invoked through `mdtimepicker(target, method, ...args)` */
export type TimePickerMethod =
    | 'setValue'
    | 'setMinTime'
    | 'setMaxTime'
    | 'setHour'
    | 'setMinute'
    | 'setPeriod'
    | 'resetSelected'
    | 'show'
    | 'hide'
    | 'destroy'

/** Elements the time picker can be attached to */
export type TimePickerTarget = string | HTMLInputElement | ArrayLike<HTMLInputElement>
