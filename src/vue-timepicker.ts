import mdtimepicker from './mdtimepicker.js'
import { withoutUndefined } from './helpers.js'
import type { TimePickerEvents, TimePickerOptions, TimeRange } from './types.js'

/** The parts of the Vue 2 constructor the plugin uses */
export interface Vue2Constructor {
    component(name: string, definition: object): unknown
    directive(name: string, definition: object): unknown
}

/** Vue 2 `createElement` */
type CreateElement = (tag: string, data?: object) => unknown

interface ComponentInstance extends TimePickerEvents {
    $el: HTMLInputElement
    $emit(event: string, ...args: unknown[]): void
    options?: TimePickerOptions
    destroy(): void
}

/**
 * Vue 2 plugin; registers the `<mdtimepicker />` component and the `v-mdtimepicker` directive
 */
const plugin = {
    install(Vue: Vue2Constructor, options?: TimePickerOptions): void {
        if (options) mdtimepicker.defaults(options)

        // <mdtimepicker /> component
        Vue.component('mdtimepicker', {
            render(this: ComponentInstance, createElement: CreateElement) {
                return createElement('input', {
                    domProps: { type: 'text' },
                    on: {
                        timechanged: (e: Event) => this.$emit('timechanged', e)
                    }
                })
            },
            props: {
                options: { type: Object },
                ready: { type: Function },
                timeChanged: { type: Function },
                shown: { type: Function },
                hidden: { type: Function }
            },
            methods: {
                setValue(this: ComponentInstance, value: string) { mdtimepicker(this.$el, 'setValue', value) },
                setMinTime(this: ComponentInstance, value: string | null) { mdtimepicker(this.$el, 'setMinTime', value) },
                setMaxTime(this: ComponentInstance, value: string | null) { mdtimepicker(this.$el, 'setMaxTime', value) },
                setTimeRanges(this: ComponentInstance, ranges: TimeRange[] | null) { mdtimepicker(this.$el, 'setTimeRanges', ranges) },
                setHourInterval(this: ComponentInstance, interval: number) { mdtimepicker(this.$el, 'setHourInterval', interval) },
                setMinuteInterval(this: ComponentInstance, interval: number) { mdtimepicker(this.$el, 'setMinuteInterval', interval) },
                show(this: ComponentInstance) { mdtimepicker(this.$el, 'show') },
                hide(this: ComponentInstance) { mdtimepicker(this.$el, 'hide') },
                destroy(this: ComponentInstance) { mdtimepicker(this.$el, 'destroy') }
            },
            mounted(this: ComponentInstance) {
                const options = this.options || {}

                mdtimepicker(this.$el, {
                    ...options,
                    events: {
                        ...options.events,
                        ...withoutUndefined({ ready: this.ready, timeChanged: this.timeChanged, shown: this.shown, hidden: this.hidden })
                    }
                })
            },
            beforeDestroy(this: ComponentInstance) {
                this.destroy()
            }
        })

        // v-mdtimepicker directive
        Vue.directive('mdtimepicker', {
            bind(el: HTMLInputElement, binding: { value?: TimePickerOptions }) {
                mdtimepicker(el, binding.value)
            },
            unbind(el: HTMLInputElement) {
                mdtimepicker(el, 'destroy')
            }
        })
    }
}

export default plugin
