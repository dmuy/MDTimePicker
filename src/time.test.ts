import { describe, expect, it } from 'vitest'
import { Time, parseTime } from './time.js'

describe('Time', () => {
    it('returns the 12-hour clock hour', () => {
        expect(new Time(0, 0).getHour(true)).toBe(12)
        expect(new Time(12, 0).getHour(true)).toBe(12)
        expect(new Time(13, 0).getHour(true)).toBe(1)
        expect(new Time(23, 0).getHour()).toBe(23)
    })

    it('inverts the period', () => {
        const t = new Time(9, 30)

        t.invert()
        expect(t.hour).toBe(21)
        t.invert()
        expect(t.hour).toBe(9)
    })

    it('formats 12- and 24-hour values', () => {
        expect(new Time(9, 5).format('h:mm tt')).toBe('9:05 AM')
        expect(new Time(9, 5).format('h:mm tt', true)).toBe('09:05 AM')
        expect(new Time(0, 0).format('h:mm t')).toBe('12:00 am')
        expect(new Time(15, 45).format('hh:mm')).toBe('15:45')
        expect(new Time(15, 45).format('hh:mm:ss.000')).toBe('15:45:00.000')
    })

    it('validates ranges', () => {
        expect(new Time(23, 59).isValid()).toBe(true)
        expect(new Time(24, 0).isValid()).toBe(false)
        expect(new Time(NaN, 0).isValid()).toBe(false)
    })
})

describe('parseTime', () => {
    it.each([
        ['9:05 AM', 'h:mm tt', false, 9, 5],
        ['9:05 PM', 'h:mm tt', false, 21, 5],
        ['12:00 AM', 'h:mm tt', false, 0, 0],
        ['12:30 PM', 'h:mm tt', false, 12, 30],
        ['09:05 pm', 'h:mm t', true, 21, 5],
        ['15:45', 'hh:mm', false, 15, 45],
        ['00:10', 'hh:mm', false, 0, 10],
        ['7:15', 'h:mm', false, 7, 15],
        ['12:30', 'h:mm', false, 12, 30],
        ['12:30 AM', 'h:mm tt', false, 0, 30],
        // unpadded values are accepted where padding is expected
        ['1:05 PM', 'h:mm tt', true, 13, 5],
        ['9:30', 'hh:mm', false, 9, 30]
    ])('parses %s with %s', (value, format, padding, hour, minute) => {
        const t = parseTime(value, format, padding)

        expect([t.hour, t.minute]).toEqual([hour, minute])
    })

    it('round-trips with format', () => {
        for (let h = 0; h < 24; h++) {
            for (const m of [0, 7, 30, 59]) {
                const t = new Time(h, m)

                expect(parseTime(t.format('h:mm tt'), 'h:mm tt')).toEqual(t)
                expect(parseTime(t.format('h:mm tt', true), 'h:mm tt', true)).toEqual(t)
                expect(parseTime(t.format('hh:mm'), 'hh:mm')).toEqual(t)
            }
        }
    })

    it('round-trips 12-hour times without a period token (hours 1-12)', () => {
        for (let h = 1; h <= 12; h++) {
            const t = new Time(h, 30)

            expect(parseTime(t.format('h:mm'), 'h:mm')).toEqual(t)
        }
    })

    it('yields an invalid time for garbage input', () => {
        expect(parseTime('not a time', 'h:mm tt').isValid()).toBe(false)
    })
})
