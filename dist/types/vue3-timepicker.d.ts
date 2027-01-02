import { type App, type Directive, type PropType } from 'vue';
import type { TimePickerEvents, TimePickerOptions, TimeRange } from './types.js';
type Callback<K extends keyof TimePickerEvents> = PropType<NonNullable<TimePickerEvents[K]>>;
/**
 * `<mdtimepicker />` component
 */
export declare const MdTimePicker: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    options: {
        type: PropType<TimePickerOptions>;
        default: undefined;
    };
    ready: {
        type: Callback<'ready'>;
        default: undefined;
    };
    timeChanged: {
        type: Callback<'timeChanged'>;
        default: undefined;
    };
    shown: {
        type: Callback<'shown'>;
        default: undefined;
    };
    hidden: {
        type: Callback<'hidden'>;
        default: undefined;
    };
}>, {}, {}, {}, {
    setValue(value: string): void;
    setMinTime(value: string | null): void;
    setMaxTime(value: string | null): void;
    setTimeRanges(ranges: TimeRange[] | null): void;
    setHourInterval(interval: number): void;
    setMinuteInterval(interval: number): void;
    show(): void;
    hide(): void;
    destroy(): void;
}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, "timechanged"[], "timechanged", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    options: {
        type: PropType<TimePickerOptions>;
        default: undefined;
    };
    ready: {
        type: Callback<'ready'>;
        default: undefined;
    };
    timeChanged: {
        type: Callback<'timeChanged'>;
        default: undefined;
    };
    shown: {
        type: Callback<'shown'>;
        default: undefined;
    };
    hidden: {
        type: Callback<'hidden'>;
        default: undefined;
    };
}>> & Readonly<{
    onTimechanged?: ((...args: any[]) => any) | undefined;
}>, {
    options: TimePickerOptions;
    ready: (this: import("./picker.js").MDTimePicker, picker: import("./picker.js").MDTimePicker) => void;
    timeChanged: (this: import("./picker.js").MDTimePicker, data: import("./types.js").TimeChangedData, picker: import("./picker.js").MDTimePicker) => void;
    shown: (this: import("./picker.js").MDTimePicker, picker: import("./picker.js").MDTimePicker) => void;
    hidden: (this: import("./picker.js").MDTimePicker, picker: import("./picker.js").MDTimePicker) => void;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/**
 * `v-mdtimepicker` directive
 */
export declare const vMdTimePicker: Directive<HTMLInputElement, TimePickerOptions | undefined>;
/**
 * Vue 3 plugin; registers the `<mdtimepicker />` component and the `v-mdtimepicker` directive
 */
declare const plugin: {
    install(app: App, options?: TimePickerOptions): void;
};
export default plugin;
