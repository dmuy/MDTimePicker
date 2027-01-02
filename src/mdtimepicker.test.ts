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

    it('enables and disables time ranges', () => {
        const el = input('10:00 AM')

        mdtimepicker(el, {
            timeRanges: [
                { from: '9:00 AM', to: '1:00 PM' },
                { from: '1:01 PM', to: '2:00 PM', enabled: false },
                { from: '2:01 PM', to: '6:00 PM', enabled: true }
            ]
        })

        const picker = pickerOf(el), disabled = (h: number, m: number) => picker.isDisabled(h, m, false)

        expect([disabled(8, 59), disabled(9, 0), disabled(13, 0)]).toEqual([true, false, false])
        expect([disabled(13, 1), disabled(14, 0), disabled(14, 1)]).toEqual([true, true, false])
        expect([disabled(18, 0), disabled(18, 1)]).toEqual([false, true])

        // hour digits stay enabled while any of their minutes is
        expect([8, 13, 14, 18, 19].map(h => picker.isDisabled(h, 0, true))).toEqual([true, false, false, false, true])

        picker.show()
        picker.setHour(13)
        picker.setMinute(30)
        picker.timepicker.clockHolder.buttonsHolder.btnOk.click()
        expect(el.value).toBe('10:00 AM')
    })

    it('only blocks the disabled ranges when none is enabled, also past midnight and inside an enabled range', () => {
        const a = input(), b = input()

        mdtimepicker(a, { is24hour: true, timeRanges: [{ from: '22:00', to: '02:00', enabled: false }] })
        mdtimepicker(b, { is24hour: true, timeRanges: [{ from: '09:00', to: '18:00' }, { from: '12:00', to: '13:00', enabled: false }] })

        expect([21, 22, 0, 2, 3].map(h => pickerOf(a).isDisabled(h, 0, false))).toEqual([false, true, true, true, false])
        expect([11, 12, 14, 19].map(h => pickerOf(b).isDisabled(h, 0, false))).toEqual([false, true, false, true])
    })

    it('limits hours and minutes to the intervals', () => {
        const el = input('', { 'data-mintime': '8:58 AM' })

        mdtimepicker(el, { hourInterval: 2, minuteInterval: 5 })

        const picker = pickerOf(el)

        expect(picker.isDisabled(10, 5, false)).toBe(false)
        expect(picker.isDisabled(10, 6, false)).toBe(true)
        expect(picker.isDisabled(11, 5, false)).toBe(true)
        // no multiple of 5 is left in the hour after 8:58
        expect(picker.isDisabled(8, 0, true)).toBe(true)
    })

    it('opens an empty input on the first selectable time', () => {
        vi.setSystemTime(new Date(2026, 0, 1, 10, 58))

        const a = input(), b = input(), c = input()

        mdtimepicker(a)
        mdtimepicker(b, { minuteInterval: 5 })
        mdtimepicker(c, { timeRanges: [{ from: '9:00 AM', to: '10:00 AM' }] })

        const opened = [a, b, c].map(el => {
            pickerOf(el).show()

            return pickerOf(el).selected.format('hh:mm')
        })

        expect(opened).toEqual(['10:58', '11:00', '09:00'])
    })

    it('changes ranges and intervals after setup, also while open', () => {
        const el = input('10:00 AM')

        mdtimepicker(el)

        const picker = pickerOf(el), { hours, minutes } = picker.timepicker.clockHolder.clock,
            has = (holder: HTMLElement, digit: string, name: string) => holder.querySelector(`[data-${digit}]`)!.classList.contains(name)

        picker.show()
        mdtimepicker(el, 'setTimeRanges', [{ from: '9:00 AM', to: '11:59 AM' }])
        expect([has(hours, 'hour="8"', 'digit--disabled'), has(hours, 'hour="9"', 'digit--disabled')]).toEqual([true, false])

        mdtimepicker(el, 'setHourInterval', 2)
        expect(has(hours, 'hour="9"', 'digit--disabled')).toBe(true)

        // invalid values throw and keep the current ones
        expect(() => mdtimepicker(el, 'setTimeRanges', [{ from: 'nope', to: '1:00 PM' }])).toThrow(/timeRanges/)
        expect(() => mdtimepicker(el, 'setHourInterval', 0)).toThrow(/hourInterval/)
        expect([picker.isDisabled(8, 0, false), picker.isDisabled(11, 0, false)]).toEqual([true, true])

        mdtimepicker(el, 'setTimeRanges', null)
        mdtimepicker(el, 'setHourInterval', 1)
        expect(hours.querySelector('.digit--disabled')).toBeNull()

        picker.timepicker.timeHolder.minute.click()
        mdtimepicker(el, 'setMinuteInterval', 5)
        expect([has(minutes, 'minute="6"', 'digit--skipped'), has(minutes, 'minute="6"', 'digit--disabled')]).toEqual([true, true])

        mdtimepicker(el, 'setMinuteInterval', 1)
        expect(minutes.querySelector('.digit--skipped, .digit--disabled')).toBeNull()
    })

    it('greys out OK while the selected time is disabled', () => {
        vi.setSystemTime(new Date(2026, 0, 1, 10, 0))

        const el = input('10:03 AM')

        mdtimepicker(el, { minuteInterval: 5 })

        const picker = pickerOf(el), ok = picker.timepicker.clockHolder.buttonsHolder.btnOk,
            greyed = () => ok.classList.contains('button--disabled')

        picker.show()
        expect(greyed()).toBe(true)

        picker.setMinute(5)
        expect(greyed()).toBe(false)

        mdtimepicker(el, 'setMinTime', '11:00 AM')
        expect(greyed()).toBe(true)
        picker.setHour(11)
        expect(greyed()).toBe(false)

        mdtimepicker(el, 'setMaxTime', '11:30 AM')
        picker.setPeriod('pm')
        expect(greyed()).toBe(true)

        // the selection is overtaken by the clock while the picker is open
        mdtimepicker(el, 'setMaxTime', null)
        mdtimepicker(el, 'setMinTime', 'now')
        expect(greyed()).toBe(false)
        vi.setSystemTime(new Date(2026, 0, 1, 23, 30))
        ok.click()
        expect(greyed()).toBe(true)
        expect(el.value).toBe('10:03 AM')
    })

    it('rejects invalid ranges and intervals and leaves the input untouched', () => {
        const el = input()

        expect(() => mdtimepicker(el, { timeRanges: [{ from: 'nope', to: '1:00 PM' }] })).toThrow(/timeRanges/)
        expect(() => mdtimepicker(el, { minuteInterval: 0 })).toThrow(/minuteInterval/)
        expect(() => mdtimepicker(el, { hourInterval: 1.5 })).toThrow(/hourInterval/)
        expect(el.readOnly).toBe(false)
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
