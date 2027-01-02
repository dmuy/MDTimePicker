import { MDTP_DATA, DEFAULT_CLASS, DEFAULTS, FORMAT_24H } from './vars.js'
import { mergeOptions } from './helpers.js'
import { MDTimePicker, type PickerHost } from './picker.js'
import type { TimePickerConfig, TimePickerMethod, TimePickerOptions, TimePickerTarget } from './types.js'

export { MDTimePicker } from './picker.js'
export { Time } from './time.js'
export type { TimeChangedEvent } from './helpers.js'
export type {
    Period,
    TimeChangedData,
    TimePickerConfig,
    TimePickerEvents,
    TimePickerMethod,
    TimePickerOptions,
    TimePickerTarget,
    TimePickerView,
    TimeRange
} from './types.js'

const METHODS: readonly TimePickerMethod[] = [
    'setValue', 'setMinTime', 'setMaxTime', 'setTimeRanges', 'setHourInterval', 'setMinuteInterval', 'setHour', 'setMinute', 'setPeriod', 'resetSelected', 'show', 'hide', 'destroy'
]

/** Options set through `mdtimepicker.defaults()` */
let globalOptions: TimePickerOptions = {}

function isMethod(value: unknown): value is TimePickerMethod {
    return typeof value === 'string' && (METHODS as readonly string[]).indexOf(value) >= 0
}

function isElementList(value: unknown): value is ArrayLike<HTMLInputElement> {
    return Array.isArray(value)
        || (typeof NodeList !== 'undefined' && value instanceof NodeList)
        || (typeof HTMLCollection !== 'undefined' && value instanceof HTMLCollection)
}

function isElement(value: unknown): value is HTMLInputElement {
    return typeof Element !== 'undefined' && value instanceof Element
}

/**
 * Resolves the configuration of a new time picker
 * @param options Options passed on initialization
 */
function resolveConfig(options: TimePickerOptions | undefined): TimePickerConfig {
    const config = mergeOptions(DEFAULTS, globalOptions, options)
    const hasFormat = (options && options.format !== undefined) || globalOptions.format !== undefined

    // the 24-hour clock defaults to a 24-hour format unless one was given
    if (config.is24hour && !hasFormat) config.format = FORMAT_24H

    return config
}

/**
 * Initializes time pickers on the inputs matching `.mdtimepicker-input`
 * @param options Time picker options
 */
function mdtimepicker(options?: TimePickerOptions): void
/**
 * Initializes time pickers on the target inputs
 * @param target Selector, input element, or list of input elements
 * @param options Time picker options
 */
function mdtimepicker(target: TimePickerTarget, options?: TimePickerOptions): void
/**
 * Calls a time picker method on the target inputs, initializing them first if needed
 * @param target Selector, input element, or list of input elements
 * @param method Method name
 * @param args Method arguments
 */
function mdtimepicker<M extends TimePickerMethod>(target: TimePickerTarget, method: M, ...args: Parameters<MDTimePicker[M]>): void
function mdtimepicker(...args: unknown[]): void {
    const [arg0, arg1] = args,
        arg0IsList = isElementList(arg0),
        arg0IsElem = isElement(arg0),
        hasTarget = typeof arg0 === 'string' || arg0IsList || arg0IsElem

    let inputs: ArrayLike<HTMLInputElement>

    if (typeof arg0 === 'string') inputs = document.querySelectorAll<HTMLInputElement>(arg0)
    else if (arg0IsList) inputs = arg0
    else if (arg0IsElem) inputs = [arg0]
    else inputs = document.querySelectorAll<HTMLInputElement>(DEFAULT_CLASS)

    const options = (!hasTarget && arg0 && typeof arg0 === 'object' ? arg0
        : hasTarget && arg1 && typeof arg1 === 'object' ? arg1 : undefined) as TimePickerOptions | undefined

    const method = hasTarget && typeof arg1 === 'string' ? arg1 : null

    if (method !== null && !isMethod(method))
        throw new Error(`mdtimepicker: unknown method "${method}".`)

    Array.from(inputs).forEach(el => {
        const host = el as PickerHost
        let picker = host[MDTP_DATA]

        if (!picker) {
            // nothing to destroy on an input that was never initialized
            if (method === 'destroy') return

            picker = host[MDTP_DATA] = new MDTimePicker(host, resolveConfig(options))
        }

        if (method !== null) {
            (picker[method] as (...params: unknown[]) => void).apply(picker, args.slice(2))
        }
    })
}

/**
 * Sets the default options of time pickers initialized afterwards; replaces previously set defaults
 * @param options Default options
 */
mdtimepicker.defaults = function (options: TimePickerOptions): void {
    globalOptions = mergeOptions(options)
}

export default mdtimepicker
