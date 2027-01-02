import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdtimepicker, { type TimePickerOptions } from './mdtimepicker.js'
import type { MDTimePicker, PickerHost } from './picker.js'

const SIZE = 256, CENTER = SIZE / 2
const OUTER = CENTER - 32          // radius of the outer digits
const INNER = SIZE * 0.36 - 24     // radius of the inner (24-hour) digits

function setup(value: string, options: TimePickerOptions = {}, attrs: Record<string, string> = {}): MDTimePicker {
    const el = document.createElement('input') as PickerHost

    el.value = value
    Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]))
    document.body.appendChild(el)
    mdtimepicker(el, options)

    const picker = el._mdtimepicker!

    // jsdom has no layout; place the clock face at the page origin
    picker.timepicker.clockHolder.clock.wrapper.getBoundingClientRect = () =>
        ({ left: 0, top: 0, width: SIZE, height: SIZE, right: SIZE, bottom: SIZE, x: 0, y: 0, toJSON() {} }) as DOMRect

    picker.show()
    vi.runAllTimers()

    return picker
}

/**
 * Dispatches a pointer event at a clock position
 * @param angle Clockwise degrees from 12 o'clock
 */
function pointer(picker: MDTimePicker, type: string, angle: number, radius = OUTER, target?: Element) {
    const rad = angle * Math.PI / 180

    ;(target ?? picker.timepicker.clockHolder.clock.wrapper).dispatchEvent(new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        button: type === 'pointermove' ? -1 : 0,
        clientX: CENTER + radius * Math.sin(rad),
        clientY: CENTER - radius * Math.cos(rad)
    }))
}

function activeDigit(holder: HTMLElement): string | undefined {
    const el = holder.querySelector<HTMLElement>('.mdtp__digit.active')

    return el?.dataset.hour ?? el?.dataset.minute
}

beforeEach(() => {
    vi.useFakeTimers()
})

afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
})

describe('clock hand dragging', () => {
    it('moves the hour hand while dragging and switches to minutes on release', () => {
        const picker = setup('10:00 AM'), hours = picker.timepicker.clockHolder.clock.hours

        pointer(picker, 'pointerdown', 30)
        expect(picker.selected.hour).toBe(1)
        expect(activeDigit(hours)).toBe('1')
        expect(picker.timepicker.clockHolder.clock.wrapper.classList.contains('dragging')).toBe(true)

        pointer(picker, 'pointermove', 64)
        expect(picker.selected.hour).toBe(2)

        pointer(picker, 'pointermove', 91)
        expect(picker.activeView).toBe('hours')

        pointer(picker, 'pointerup', 91)
        expect(picker.selected.hour).toBe(3)
        expect(picker.activeView).toBe('minutes')
        expect(picker.timepicker.clockHolder.clock.wrapper.classList.contains('dragging')).toBe(false)
    })

    it('keeps the selected period in 12-hour mode', () => {
        const picker = setup('10:00 PM')

        pointer(picker, 'pointerdown', 0)
        pointer(picker, 'pointerup', 0)

        expect(picker.selected.hour).toBe(12)
        expect(picker.selected.getPeriod()).toBe('PM')
    })

    it('a press without moving selects like a click', () => {
        const picker = setup('10:00 AM')

        pointer(picker, 'pointerdown', 180)
        pointer(picker, 'pointerup', 180)

        expect(picker.selected.hour).toBe(6)
        expect(picker.activeView).toBe('minutes')
    })

    it('moves the minute hand to the nearest minute', () => {
        const picker = setup('10:00 AM'), minutes = picker.timepicker.clockHolder.clock.minutes

        pointer(picker, 'pointerdown', 0)
        pointer(picker, 'pointerup', 0)
        expect(picker.activeView).toBe('minutes')

        pointer(picker, 'pointerdown', 92)
        expect(picker.selected.minute).toBe(15)

        pointer(picker, 'pointermove', 200)
        expect(picker.selected.minute).toBe(33)
        expect(activeDigit(minutes)).toBe('33')

        pointer(picker, 'pointermove', 358)
        pointer(picker, 'pointerup', 358)
        expect(picker.selected.minute).toBe(0)
        // releasing in the minutes view stays there
        expect(picker.activeView).toBe('minutes')
        expect(picker.timepicker.timeHolder.minute.textContent).toBe('00')
    })

    it.each([
        [5, 14, 0], [5, 16, 5], [5, 356, 0],
        // 60 is not a multiple of 7: the last step is 56
        [7, 340, 56], [7, 359, 0]
    ])('snaps to the %i-minute interval at %i degrees', (minuteInterval, angle, expected) => {
        const picker = setup('10:30 AM', { minuteInterval })

        pointer(picker, 'pointerdown', 0)
        pointer(picker, 'pointerup', 0)
        pointer(picker, 'pointerdown', angle)
        pointer(picker, 'pointerup', angle)

        expect(picker.selected.minute).toBe(expected)
    })

    it('uses the inner ring for 1 - 12 in 24-hour mode', () => {
        const picker = setup('', { is24hour: true })

        pointer(picker, 'pointerdown', 30, OUTER)
        expect(picker.selected.hour).toBe(13)

        pointer(picker, 'pointermove', 15, INNER)
        expect(picker.selected.hour).toBe(1)

        pointer(picker, 'pointermove', 0, OUTER)
        expect(picker.selected.hour).toBe(0)

        pointer(picker, 'pointerup', 345, INNER)
        expect(picker.selected.hour).toBe(12)
    })

    it('skips disabled values and leaves the hand on the last valid one', () => {
        const picker = setup('10:00 AM', {}, { 'data-mintime': '9:00 AM' })

        pointer(picker, 'pointerdown', 240) // 8 AM, disabled
        expect(picker.selected.hour).toBe(10)

        pointer(picker, 'pointermove', 330) // 11 AM
        expect(picker.selected.hour).toBe(11)

        pointer(picker, 'pointermove', 240)
        expect(picker.selected.hour).toBe(11)

        pointer(picker, 'pointerup', 240)
        expect(picker.activeView).toBe('minutes')
    })

    it('stays in the hours view if only disabled hours were touched', () => {
        const picker = setup('10:00 AM', {}, { 'data-mintime': '9:00 AM' })

        pointer(picker, 'pointerdown', 240)
        pointer(picker, 'pointerup', 240)

        expect(picker.selected.hour).toBe(10)
        expect(picker.activeView).toBe('hours')
    })

    it('ignores moves without a pressed pointer', () => {
        const picker = setup('10:00 AM')

        pointer(picker, 'pointermove', 90)
        expect(picker.selected.hour).toBe(10)

        picker.timepicker.timeHolder.pm.click()
        expect(picker.selected.hour).toBe(22)
    })

    it('ignores presses at the centre', () => {
        const picker = setup('10:00 AM')

        pointer(picker, 'pointerdown', 0, 2)
        pointer(picker, 'pointerup', 0, 2)

        expect(picker.selected.hour).toBe(10)
        expect(picker.activeView).toBe('hours')
    })

    it('a cancelled drag keeps the selection but does not switch views', () => {
        const picker = setup('10:00 AM')

        pointer(picker, 'pointerdown', 90)
        pointer(picker, 'pointercancel', 90)
        pointer(picker, 'pointermove', 180)

        expect(picker.selected.hour).toBe(3)
        expect(picker.activeView).toBe('hours')
    })
})
