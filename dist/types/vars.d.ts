import type { TimePickerConfig } from './types.js';
/** Property name under which the picker instance is stored on its input element */
export declare const MDTP_DATA = "_mdtimepicker";
/** Default time picker input query selector */
export declare const DEFAULT_CLASS = ".mdtimepicker-input";
/** Starting degree value for hour hand */
export declare const HOUR_START_DEG = 120;
/** Hour hand degree increment */
export declare const HOUR_DEG_INCR = 30;
/** Starting degree value for minute hand */
export declare const MIN_START_DEG = 90;
/** Minute hand degree increment */
export declare const MIN_DEG_INCR = 6;
/** Degree limit */
export declare const END_DEG = 360;
/** Duration of the hour/minute view switch animation (ms) */
export declare const VIEW_ANIM_SPEED = 350;
/** Duration of the hide animation (ms) */
export declare const HIDE_ANIM_SPEED = 300;
/** Format used when `is24hour` is set and no `format` is given */
export declare const FORMAT_24H = "hh:mm";
/** Default time picker configurations */
export declare const DEFAULTS: Readonly<TimePickerConfig>;
