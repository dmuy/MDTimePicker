/**
 * CommonJS declarations: `require('@dmuy/timepicker')` returns the `mdtimepicker` function itself (UMD build)
 */
type Esm = typeof import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } })

declare const mdtimepicker: Esm['default']

declare namespace mdtimepicker {
    export type MDTimePicker = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).MDTimePicker
    export type Time = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).Time
    export type Period = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).Period
    export type TimeChangedData = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimeChangedData
    export type TimeChangedEvent = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimeChangedEvent
    export type TimePickerConfig = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimePickerConfig
    export type TimePickerEvents = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimePickerEvents
    export type TimePickerMethod = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimePickerMethod
    export type TimePickerOptions = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimePickerOptions
    export type TimePickerTarget = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimePickerTarget
    export type TimePickerView = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimePickerView
    export type TimeRange = import('./types/mdtimepicker.js', { with: { 'resolution-mode': 'import' } }).TimeRange
}

export = mdtimepicker
