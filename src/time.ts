import { pad } from './helpers.js'
import type { Period } from './types.js'

/**
 * Time class
 */
export class Time {
    /**
     * Creates a time object
     * @param hour Hour value (0 - 23)
     * @param minute Minute value (0 - 59)
     */
    constructor(public hour: number, public minute: number) {}

    setHour(value: number): void { this.hour = value }

    /**
     * Returns the hour value
     * @param is12Hour `true` to return the hour in 12-hour clock (1 - 12)
     */
    getHour(is12Hour = false): number {
        if (!is12Hour) return this.hour

        return this.hour === 0 || this.hour === 12 ? 12 : this.hour % 12
    }

    /** Switches the time to the other period (AM <-> PM) */
    invert(): void {
        if (this.getPeriod() === 'AM') this.setHour(this.hour + 12)
        else this.setHour(this.hour - 12)
    }

    setMinutes(value: number): void { this.minute = value }

    getMinutes(): number { return this.minute }

    getPeriod(): Period { return this.hour < 12 ? 'AM' : 'PM' }

    /** `true` if both hour and minute are within range */
    isValid(): boolean {
        return Number.isInteger(this.hour) && this.hour >= 0 && this.hour < 24
            && Number.isInteger(this.minute) && this.minute >= 0 && this.minute < 60
    }

    /**
     * Formats the time
     * @param format Time format (`h`, `hh`, `mm`, `ss`, `t`, `tt`)
     * @param hourPadding Zero-pads the `h` hour value
     */
    format(format: string, hourPadding = false): string {
        const is24Hour = (format.match(/h/g) || []).length > 1

        return format.replace(/(hh|h|mm|ss|tt|t)/g, token => {
            switch (token) {
                case 'h': {
                    const hour = this.getHour(true)

                    return hourPadding ? pad(hour) : String(hour)
                }
                case 'hh': return pad(this.hour)
                case 'mm': return pad(this.minute)
                case 'ss': return '00'
                case 't': return is24Hour ? '' : this.getPeriod().toLowerCase()
                case 'tt': return is24Hour ? '' : this.getPeriod()
                default: return token
            }
        })
    }
}

/**
 * Parses a time string into a Time object
 * @param time Time value
 * @param format Time format the value is written in
 * @param hourPadding `true` if the `h` hour value is zero-padded
 */
export function parseTime(time: string, format: string, hourPadding = false): Time {
    const is24Hour = (format.match(/h/g) || []).length > 1,
        tLength = (format.match(/t/g) || []).length,
        fH = format.indexOf('h'),
        lH = format.lastIndexOf('h')

    let hour: string

    // Parse hour
    if (hourPadding || is24Hour) {
        // drop the separator picked up when the hour has one digit
        hour = time.slice(fH, fH + 2).replace(/\D+$/, '')
    } else {
        const prev = format.substring(fH - 1, fH), next = format.substring(lH + 1, lH + 2)

        if (lH === format.length - 1) {
            hour = time.substring(time.indexOf(prev, fH - 1) + 1)
        } else if (fH === 0) {
            hour = time.substring(0, time.indexOf(next, fH))
        } else {
            hour = time.substring(time.indexOf(prev, fH - 1) + 1, time.indexOf(next, fH + 1))
        }
    }

    // Replace the hour token with the actual hour so the remaining offsets line up with the value
    const resolved = format.replace(/(hh|h)/g, hour),
        fM = resolved.indexOf('m'),
        lM = resolved.lastIndexOf('m'),
        fT = resolved.indexOf('t')

    // Parse minute
    let min: string

    if (lM === resolved.length - 1) {
        min = time.substring(time.indexOf(resolved.substring(fM - 1, fM), fM - 1) + 1)
    } else if (fM === 0) {
        min = time.substring(0, 2)
    } else {
        min = time.slice(fM, fM + 2)
    }

    // Parse period
    const hourValue = parseInt(hour, 10)
    let period: string

    if (is24Hour) period = hourValue > 11 ? 'pm' : 'am'
    else period = fT < 0 || tLength === 0 ? '' : time.slice(fT, fT + 2)

    const isPm = period.toLowerCase() === 'pm',
        result = new Time(hourValue, parseInt(min, 10))

    if (!is24Hour && tLength > 0 && ((isPm && hourValue < 12) || (!isPm && hourValue === 12))) result.invert()

    return result
}
