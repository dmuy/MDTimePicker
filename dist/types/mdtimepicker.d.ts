import { MDTimePicker } from './picker.js';
import type { TimePickerMethod, TimePickerOptions, TimePickerTarget } from './types.js';
export { MDTimePicker } from './picker.js';
export { Time } from './time.js';
export type { TimeChangedEvent } from './helpers.js';
export type { Period, TimeChangedData, TimePickerConfig, TimePickerEvents, TimePickerMethod, TimePickerOptions, TimePickerTarget, TimePickerView, TimeRange } from './types.js';
/**
 * Initializes time pickers on the inputs matching `.mdtimepicker-input`
 * @param options Time picker options
 */
declare function mdtimepicker(options?: TimePickerOptions): void;
declare namespace mdtimepicker {
    var defaults: (options: TimePickerOptions) => void;
}
/**
 * Initializes time pickers on the target inputs
 * @param target Selector, input element, or list of input elements
 * @param options Time picker options
 */
declare function mdtimepicker(target: TimePickerTarget, options?: TimePickerOptions): void;
/**
 * Calls a time picker method on the target inputs, initializing them first if needed
 * @param target Selector, input element, or list of input elements
 * @param method Method name
 * @param args Method arguments
 */
declare function mdtimepicker<M extends TimePickerMethod>(target: TimePickerTarget, method: M, ...args: Parameters<MDTimePicker[M]>): void;
export default mdtimepicker;
