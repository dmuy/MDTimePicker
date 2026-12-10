import type { Period } from './types.js';
/**
 * Time class
 */
export declare class Time {
    hour: number;
    minute: number;
    /**
     * Creates a time object
     * @param hour Hour value (0 - 23)
     * @param minute Minute value (0 - 59)
     */
    constructor(hour: number, minute: number);
    setHour(value: number): void;
    /**
     * Returns the hour value
     * @param is12Hour `true` to return the hour in 12-hour clock (1 - 12)
     */
    getHour(is12Hour?: boolean): number;
    /** Switches the time to the other period (AM <-> PM) */
    invert(): void;
    setMinutes(value: number): void;
    getMinutes(): number;
    getPeriod(): Period;
    /** `true` if both hour and minute are within range */
    isValid(): boolean;
    /**
     * Formats the time
     * @param format Time format (`h`, `hh`, `mm`, `ss`, `t`, `tt`)
     * @param hourPadding Zero-pads the `h` hour value
     */
    format(format: string, hourPadding?: boolean): string;
}
/**
 * Parses a time string into a Time object
 * @param time Time value
 * @param format Time format the value is written in
 * @param hourPadding `true` if the `h` hour value is zero-padded
 */
export declare function parseTime(time: string, format: string, hourPadding?: boolean): Time;
