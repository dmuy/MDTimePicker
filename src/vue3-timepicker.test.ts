import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref, withDirectives, resolveDirective, resolveComponent } from 'vue'
import plugin from './vue3-timepicker.js'
import mdtimepicker from './mdtimepicker.js'
import type { PickerHost } from './picker.js'

afterEach(() => {
    document.body.innerHTML = ''
    mdtimepicker.defaults({})
})

function mount(render: () => ReturnType<typeof h>) {
    const root = document.createElement('div')

    document.body.appendChild(root)

    const app = createApp(defineComponent({ render }))

    app.use(plugin)
    app.mount(root)

    return { app, root }
}

describe('Vue 3 plugin', () => {
    it('component initializes, emits timechanged and cleans up on unmount', async () => {
        const onTimechanged = vi.fn(), timeChanged = vi.fn(), optionsReady = vi.fn()

        const { app, root } = mount(() => h(resolveComponent('mdtimepicker') as never, {
            options: { clearBtn: true, events: { ready: optionsReady } },
            timeChanged,
            onTimechanged
        }))

        await nextTick()

        const el = root.querySelector('input') as PickerHost
        const picker = el._mdtimepicker

        expect(el.type).toBe('text')
        expect(picker).toBeDefined()
        // callbacks from `options.events` survive alongside callback props
        expect(optionsReady).toHaveBeenCalledOnce()

        picker!.timepicker.clockHolder.buttonsHolder.btnClear.click()

        expect(timeChanged).toHaveBeenCalledOnce()
        expect(onTimechanged).toHaveBeenCalledOnce()

        app.unmount()

        expect(document.querySelector('.mdtimepicker')).toBeNull()
    })

    it('directive initializes and destroys the picker', async () => {
        const show = ref(true)

        mount(() => show.value
            ? withDirectives(h('input'), [[resolveDirective('mdtimepicker')!, { theme: 'dark' }]])
            : h('span'))

        await nextTick()

        const overlay = document.querySelector('.mdtimepicker .mdtp__wrapper') as HTMLElement

        expect(overlay.dataset.theme).toBe('dark')

        show.value = false
        await nextTick()

        expect(document.querySelector('.mdtimepicker')).toBeNull()
    })
})
