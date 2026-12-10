import type { TimeChangedData, TimePickerConfig, TimePickerOptions } from './types.js';
/** Event dispatched on the input with the change data on both `detail` and `data` */
export type TimeChangedEvent = CustomEvent<TimeChangedData> & {
    data: TimeChangedData;
};
/**
 * Creates an HTML element
 * @param tag HTML tag name
 * @param attributes Attributes to set
 * @param text Text content
 */
export declare function createElem<K extends keyof HTMLElementTagNameMap>(tag: K, attributes?: Record<string, string | number> | null, text?: string | number): HTMLElementTagNameMap[K];
/**
 * Sets attributes on an element; `null` removes the attribute
 * @param el HTML element
 * @param attrs Attributes to set
 */
export declare function setAttributes(el: Element, attrs: Record<string, string | number | null>): void;
/**
 * Adds or removes a class
 * @param el HTML element
 * @param className Class name
 * @param force `true` to add, `false` to remove
 */
export declare function toggleClass(el: Element, className: string, force: boolean): void;
/**
 * Zero-pads a number to two digits
 * @param value Number to pad
 */
export declare function pad(value: number): string;
/**
 * Merges options in order, skipping `undefined` values; `events` are merged one level
 * deep so that callbacks from a later source don't discard those of an earlier one
 * @param base Base configuration
 * @param sources Options to merge in order
 */
export declare function mergeOptions(base: Readonly<TimePickerConfig>, ...sources: Array<TimePickerOptions | null | undefined>): TimePickerConfig;
export declare function mergeOptions(...sources: Array<TimePickerOptions | null | undefined>): TimePickerOptions;
/**
 * Triggers the `change` and `timechanged` events on the input element
 * @param el HTML input element
 * @param data Event data
 */
export declare function triggerChange(el: HTMLInputElement, data: TimeChangedData): void;
/**
 * Returns a copy of the object without its `undefined` properties
 * @param obj Source object
 */
export declare function withoutUndefined<T extends object>(obj: T): Partial<T>;
