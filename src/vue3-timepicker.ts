import { defineComponent, h, type App, type Directive, type PropType } from 'vue'
import mdtimepicker from './mdtimepicker.js'
import { withoutUndefined } from './helpers.js'
import type { TimePickerEvents, TimePickerOptions, TimeRange } from './types.js'

type Callback<K extends keyof TimePickerEvents> = PropType<NonNullable<TimePickerEvents[K]>>

/**
 * `<mdtimepicker />` component
 */
export const MdTimePicker = defineComponent({
    name: 'MdTimePicker',
    props: {
        options: { type: Object as PropType<TimePickerOptions>, default: undefined },
        ready: { type: Function as Callback<'ready'>, default: undefined },
        timeChanged: { type: Function as Callback<'timeChanged'>, default: undefined },
        shown: { type: Function as Callback<'shown'>, default: undefined },
        hidden: { type: Function as Callback<'hidden'>, default: undefined }
    },
    emits: ['timechanged'],
    methods: {
        setValue(value: string) { mdtimepicker(this.$el as HTMLInputElement, 'setValue', value) },
        setMinTime(value: string | null) { mdtimepicker(this.$el as HTMLInputElement, 'setMinTime', value) },
        setMaxTime(value: string | null) { mdtimepicker(this.$el as HTMLInputElement, 'setMaxTime', value) },
        setTimeRanges(ranges: TimeRange[] | null) { mdtimepicker(this.$el as HTMLInputElement, 'setTimeRanges', ranges) },
        setHourInterval(interval: number) { mdtimepicker(this.$el as HTMLInputElement, 'setHourInterval', interval) },
        setMinuteInterval(interval: number) { mdtimepicker(this.$el as HTMLInputElement, 'setMinuteInterval', interval) },
        show() { mdtimepicker(this.$el as HTMLInputElement, 'show') },
        hide() { mdtimepicker(this.$el as HTMLInputElement, 'hide') },
        destroy() { mdtimepicker(this.$el as HTMLInputElement, 'destroy') }
    },
    mounted() {
        const options = this.options || {}

        mdtimepicker(this.$el as HTMLInputElement, {
            ...options,
            events: {
                ...options.events,
                ...withoutUndefined({ ready: this.ready, timeChanged: this.timeChanged, shown: this.shown, hidden: this.hidden })
            }
        })
    },
    beforeUnmount() {
        this.destroy()
    },
    render() {
        return h('input', {
            type: 'text',
            onTimechanged: (e: Event) => this.$emit('timechanged', e)
        })
    }
})

/**
 * `v-mdtimepicker` directive
 */
export const vMdTimePicker: Directive<HTMLInputElement, TimePickerOptions | undefined> = {
    mounted(el, binding) { mdtimepicker(el, binding.value) },
    beforeUnmount(el) { mdtimepicker(el, 'destroy') }
}

/**
 * Vue 3 plugin; registers the `<mdtimepicker />` component and the `v-mdtimepicker` directive
 */
const plugin = {
    install(app: App, options?: TimePickerOptions): void {
        if (options) mdtimepicker.defaults(options)

        app.component('mdtimepicker', MdTimePicker)
        app.directive('mdtimepicker', vMdTimePicker)
    }
}

export default plugin
