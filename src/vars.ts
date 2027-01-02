import type { TimePickerConfig } from './types.js'

/** Property name under which the picker instance is stored on its input element */
export const MDTP_DATA = '_mdtimepicker'

/** Default time picker input query selector */
export const DEFAULT_CLASS = '.mdtimepicker-input'

/** Starting degree value for hour hand */
export const HOUR_START_DEG = 120

/** Hour hand degree increment */
export const HOUR_DEG_INCR = 30

/** Starting degree value for minute hand */
export const MIN_START_DEG = 90

/** Minute hand degree increment */
export const MIN_DEG_INCR = 6

/** Degree limit */
export const END_DEG = 360

/** Duration of the hour/minute view switch animation (ms) */
export const VIEW_ANIM_SPEED = 350

/** Duration of the hide animation (ms) */
export const HIDE_ANIM_SPEED = 300

/** Format used when `is24hour` is set and no `format` is given */
export const FORMAT_24H = 'hh:mm'

/** Default time picker configurations */
export const DEFAULTS: Readonly<TimePickerConfig> = Object.freeze({
    timeFormat: 'hh:mm:ss.000',
    format: 'h:mm tt',
    theme: 'blue',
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
})
