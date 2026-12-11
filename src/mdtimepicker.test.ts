import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdtimepicker, { type TimeChangedEvent } from './mdtimepicker.js'
import type { PickerHost } from './picker.js'

function input(value = '', attrs: Record<string, string> = {}): PickerHost {
    const el = document.createElement('input')

    el.value = value
    Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]))
    document.body.appendChild(el)

    return el as PickerHost
}

function pickerOf(el: PickerHost) {
    const picker = el._mdtimepicker

    if (!picker) throw new Error('picker not initialized')

    return picker
}

beforeEach(() => {
    vi.useFakeTimers()
})

afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
    document.body.removeAttribute('mdtimepicker-display')
    mdtimepicker.defaults({})
})

describe('mdtimepicker()', () => {
    it('initializes on an element and reads its value', () => {
        const el = input('3:30 PM')

        mdtimepicker(el)

        const picker = pickerOf(el)

        expect(el.readOnly).toBe(true)
        expect([picker.time.hour, picker.time.minute]).toEqual([15, 30])
        expect(el.getAttribute('data-time')).toBe('15:30:00.000')
        expect(document.querySelectorAll('.mdtimepicker')).toHaveLength(1)
    })

    it('initializes the default selector when given only options', () => {
        const el = input('', { class: 'mdtimepicker-input' })

        mdtimepicker({ theme: 'red' })

        expect(pickerOf(el).timepicker.wrapper.dataset.theme).toBe('red')
    })

    it('applies dark mode alongside the theme, with data-dark-mode taking precedence', () => {
        const plain = input(), dark = input(), on = input('', { 'data-dark-mode': '' }), off = input('', { 'data-dark-mode': 'false' })

        mdtimepicker(plain, { theme: 'green' })
        mdtimepicker(dark, { theme: 'green', darkMode: true })
        mdtimepicker(on)
        mdtimepicker(off, { darkMode: true })

        const isDark = (el: PickerHost) => pickerOf(el).timepicker.wrapper.classList.contains('mdtp--dark')

        expect(isDark(plain)).toBe(false)
        expect(isDark(dark)).toBe(true)
        expect(pickerOf(dark).timepicker.wrapper.dataset.theme).toBe('green')
        expect(isDark(on)).toBe(true)
        expect(isDark(off)).toBe(false)
    })

    it("follows the system color scheme with darkMode 'auto'", () => {
        const listeners = new Set<(e: MediaQueryListEvent) => void>()
        const query = {
            matches: true,
            addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.add(fn),
            removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.delete(fn)
        }
        const matchMedia = vi.fn(() => query)

        vi.stubGlobal('matchMedia', matchMedia)

        try {
            const el = input(), attr = input('', { 'data-dark-mode': 'auto' })

            mdtimepicker(el, { darkMode: 'auto' })
            mdtimepicker(attr)

            const isDark = (e: PickerHost) => pickerOf(e).timepicker.wrapper.classList.contains('mdtp--dark')

            expect(matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)')
            expect(isDark(el)).toBe(true)
            expect(isDark(attr)).toBe(true)

            listeners.forEach(fn => fn({ matches: false } as MediaQueryListEvent))
            expect(isDark(el)).toBe(false)
            expect(isDark(attr)).toBe(false)

            mdtimepicker(el, 'destroy')
            mdtimepicker(attr, 'destroy')
            expect(listeners.size).toBe(0)
        } finally {
            vi.unstubAllGlobals()
        }
    })

    it('falls back to system time for an unparsable value', () => {
        const el = input('garbage')

        mdtimepicker(el)

        expect(pickerOf(el).time.isValid()).toBe(true)
    })

    it('calls methods with arguments', () => {
        const el = input()

        mdtimepicker(el)
        mdtimepicker(el, 'setValue', '8:15 AM')

        expect(el.value).toBe('8:15 AM')
    })

    it('rejects unknown methods', () => {
        const el = input()

        expect(() => mdtimepicker(el, 'nope' as never)).toThrow(/unknown method/)
    })

    it('does not initialize an input just to destroy it', () => {
        const el = input()

        mdtimepicker(el, 'destroy')

        expect(el._mdtimepicker).toBeUndefined()
        expect(document.querySelector('.mdtimepicker')).toBeNull()
    })

    it('destroy restores the input and removes the picker', () => {
        const el = input()

        mdtimepicker(el)
        mdtimepicker(el, 'destroy')

        expect(el.readOnly).toBe(false)
        expect(el._mdtimepicker).toBeUndefined()
        expect(document.querySelector('.mdtimepicker')).toBeNull()

        el.click()
        expect(document.body.hasAttribute('mdtimepicker-display')).toBe(false)
    })

    it('forces hh:mm for is24hour unless a format is given', () => {
        const a = input(), b = input(), c = input()

        mdtimepicker(a, { is24hour: true })
        mdtimepicker(b, { is24hour: true, format: 'h:mm tt' })

        mdtimepicker.defaults({ is24hour: true })
        mdtimepicker(c)

        expect(pickerOf(a).config.format).toBe('hh:mm')
        expect(pickerOf(b).config.format).toBe('h:mm tt')
        expect(pickerOf(c).config.format).toBe('hh:mm')
    })

    it('keeps default event callbacks when options set other callbacks', () => {
        const ready = vi.fn(), shown = vi.fn()

        mdtimepicker.defaults({ events: { ready } })

        const el = input()

        mdtimepicker(el, { events: { shown } })

        expect(ready).toHaveBeenCalledOnce()
        expect(pickerOf(el).config.events.shown).toBe(shown)
    })
})

describe('MDTimePicker', () => {
    it('commits the selection on Ok and fires change events', () => {
        const el = input('10:00 AM'), timeChanged = vi.fn(), onChange = vi.fn(), onTimeChanged = vi.fn()

        document.body.addEventListener('change', onChange)
        el.addEventListener('timechanged', e => onTimeChanged((e as TimeChangedEvent).detail, (e as TimeChangedEvent).data))

        mdtimepicker(el, { events: { timeChanged } })

        const picker = pickerOf(el)

        picker.show()
        picker.setHour(14)
        picker.setMinute(45)
        picker.timepicker.clockHolder.buttonsHolder.btnOk.click()

        const data = { time: '14:45:00.000', value: '2:45 PM' }

        expect(el.value).toBe('2:45 PM')
        expect(timeChanged).toHaveBeenCalledWith(data, picker)
        expect(onChange).toHaveBeenCalledOnce()
        expect(onTimeChanged).toHaveBeenCalledWith(data, data)
    })

    it('clears the value and removes data-time', () => {
        const el = input('10:00 AM')

        mdtimepicker(el, { clearBtn: true })

        const picker = pickerOf(el)

        picker.show()
        picker.timepicker.clockHolder.buttonsHolder.btnClear.click()

        expect(el.value).toBe('')
        expect(el.hasAttribute('data-time')).toBe(false)
    })

    it.each(['btnOk', 'btnClear'] as const)('%s does not update an input disabled while the picker is open', button => {
        const el = input('10:00 AM'), timeChanged = vi.fn(), onChange = vi.fn()

        el.addEventListener('change', onChange)
        mdtimepicker(el, { clearBtn: true, events: { timeChanged } })

        const picker = pickerOf(el)

        picker.show()
        vi.runAllTimers()
        picker.setHour(14)

        el.disabled = true
        picker.timepicker.clockHolder.buttonsHolder[button].click()
        vi.runAllTimers()

        expect(el.value).toBe('10:00 AM')
        expect(el.getAttribute('data-time')).toBe('10:00:00.000')
        expect(timeChanged).not.toHaveBeenCalled()
        expect(onChange).not.toHaveBeenCalled()
        expect(picker.visible).toBe(false)
    })

    it('does not show for a disabled input', () => {
        const el = input()

        mdtimepicker(el)
        el.disabled = true
        mdtimepicker(el, 'show')
        vi.runAllTimers()

        expect(pickerOf(el).visible).toBe(false)
        expect(document.body.hasAttribute('mdtimepicker-display')).toBe(false)
    })

    it('respects min and max times', () => {
        const el = input('', { 'data-mintime': '9:30 AM', 'data-maxtime': '5:00 PM' })

        mdtimepicker(el)

        const picker = pickerOf(el)

        expect(picker.isDisabled(9, 15, false)).toBe(true)
        expect(picker.isDisabled(9, 30, false)).toBe(false)
        expect(picker.isDisabled(17, 1, false)).toBe(true)
        // hour digits are only disabled if the whole hour is out of range
        expect(picker.isDisabled(9, 0, true)).toBe(false)
    })

    it('shows and hides, firing callbacks and toggling the body attribute', () => {
        const shown = vi.fn(), hidden = vi.fn(), el = input()

        mdtimepicker(el, { events: { shown, hidden } })

        const picker = pickerOf(el)

        picker.show()
        vi.runAllTimers()
        expect(picker.visible).toBe(true)
        expect(document.body.getAttribute('mdtimepicker-display')).toBe('on')
        expect(shown).toHaveBeenCalledOnce()

        picker.hide()
        vi.runAllTimers()
        expect(picker.visible).toBe(false)
        expect(document.body.hasAttribute('mdtimepicker-display')).toBe(false)
        expect(hidden).toHaveBeenCalledOnce()

        // hiding a hidden picker is a no-op
        picker.hide()
        vi.runAllTimers()
        expect(hidden).toHaveBeenCalledOnce()
    })

    it('opens on Enter and closes on Escape', () => {
        const el = input()

        mdtimepicker(el)

        const picker = pickerOf(el)

        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }))
        vi.runAllTimers()
        expect(picker.visible).toBe(true)

        picker.timepicker.wrapper.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        vi.runAllTimers()
        expect(picker.visible).toBe(false)
    })

    it('renders 24 hour digits in 24-hour mode', () => {
        const el = input()

        mdtimepicker(el, { is24hour: true })

        expect(pickerOf(el).timepicker.clockHolder.clock.hours.children).toHaveLength(24)
        expect(document.querySelector('.mdtp__ampm')).toBeNull()
    })
})
