import { MDTP_DATA, HOUR_START_DEG, HOUR_DEG_INCR, MIN_START_DEG, MIN_DEG_INCR, END_DEG, VIEW_ANIM_SPEED, HIDE_ANIM_SPEED } from './vars.js'
import { createElem, setAttributes, toggleClass, pad, triggerChange } from './helpers.js'
import { Time, parseTime } from './time.js'
import type { Period, TimeChangedData, TimePickerConfig, TimePickerEvents, TimePickerView, TimeRange } from './types.js'

/** Input element that holds a time picker instance */
export interface PickerHost extends HTMLInputElement {
    [MDTP_DATA]?: MDTimePicker
}

type Timer = ReturnType<typeof setTimeout> | undefined

/**
 * Time picker class
 */
export class MDTimePicker {
    /** `true` while the time picker is shown */
    visible = false
    /** Current clock view */
    activeView: TimePickerView = 'hours'
    /** Input element the time picker is attached to */
    readonly input: PickerHost
    /** Resolved configuration */
    readonly config: TimePickerConfig
    /** Committed time value */
    time = new Time(0, 0)
    /** Time currently selected in the UI (committed on Ok) */
    selected = new Time(0, 0)
    /** Minimum time constraint */
    minTime?: string | null
    /** Maximum time constraint */
    maxTime?: string | null
    /** Hours between selectable hours */
    hourInterval = 1
    /** Minutes between selectable minutes */
    minuteInterval = 1
    /** Time ranges in minutes since midnight */
    private ranges: Array<{ from: number, to: number, enabled: boolean }> = []
    /** Time picker elements */
    readonly timepicker = {
        overlay: createElem('div', { class: 'mdtimepicker hidden' }),
        wrapper: createElem('div', { class: 'mdtp__wrapper', tabindex: 0 }),
        timeHolder: {
            wrapper: createElem('section', { class: 'mdtp__time_holder' }),
            headline: createElem('div', { class: 'mdtp__headline' }, 'Select time'),
            hour: createElem('span', { class: 'mdtp__time_h' }, '12'),
            dots: createElem('span', { class: 'mdtp__timedots' }, ':'),
            minute: createElem('span', { class: 'mdtp__time_m' }, '00'),
            am_pm: createElem('div', { class: 'mdtp__ampm' }),
            am: createElem('span', { class: 'mdtp__am' }, 'AM'),
            pm: createElem('span', { class: 'mdtp__pm' }, 'PM')
        },
        clockHolder: {
            wrapper: createElem('section', { class: 'mdtp__clock_holder' }),
            clock: {
                wrapper: createElem('div', { class: 'mdtp__clock' }),
                dot: createElem('span', { class: 'mdtp__clock_dot' }),
                hours: createElem('div', { class: 'mdtp__hour_holder' }),
                minutes: createElem('div', { class: 'mdtp__minute_holder' })
            },
            buttonsHolder: {
                wrapper: createElem('div', { class: 'mdtp__buttons' }),
                btnClear: createElem('span', { class: 'mdtp__button clear-btn' }, 'Clear'),
                btnOk: createElem('span', { class: 'mdtp__button ok' }, 'OK'),
                btnCancel: createElem('span', { class: 'mdtp__button cancel' }, 'Cancel')
            }
        }
    }

    private hTimeout: Timer
    private mTimeout: Timer
    private visibilityTimeout: Timer
    private readonly wasReadOnly: boolean
    /** System color scheme query, watched while `darkMode` is `'auto'` */
    private darkQuery: MediaQueryList | null = null
    private readonly onSchemeChange = (e: MediaQueryListEvent): void => {
        toggleClass(this.timepicker.wrapper, 'mdtp--dark', e.matches)
    }
    /** Hour digits with their clockwise angle from 12 o'clock, used to map pointer positions */
    private readonly hourPositions: Array<{ digit: number, angle: number, inner: boolean }> = []
    /** Pointer currently dragging the clock hand */
    private dragPointer: number | null = null
    /** `true` once the current pointer gesture has selected a value */
    private dragSelected = false
    private readonly onInputClick = (): void => { this.show() }
    private readonly onInputKeydown = (e: KeyboardEvent): void => {
        if (e.key !== 'Enter') return

        e.preventDefault()
        this.show()
    }

    /**
     * Creates a time picker object
     * @param el Input element
     * @param config Time picker configurations
     */
    constructor(el: HTMLInputElement, config: TimePickerConfig) {
        const picker = this.timepicker

        this.input = el
        this.config = config
        // these throw on invalid values, so run them before changing the input
        this.setTimeRanges(config.timeRanges)
        this.setHourInterval(config.hourInterval)
        this.setMinuteInterval(config.minuteInterval)

        this.wasReadOnly = el.readOnly
        this.input.readOnly = true

        this.setMinTime(this.input.dataset.mintime || this.config.minTime)
        this.setMaxTime(this.input.dataset.maxtime || this.config.maxTime)

        document.body.appendChild(this.setup())

        picker.overlay.addEventListener('click', () => this.hide())
        picker.wrapper.addEventListener('click', e => e.stopPropagation())
        picker.wrapper.addEventListener('keydown', e => {
            if (e.key === 'Escape') this.hide()
        })

        picker.timeHolder.am.addEventListener('click', () => {
            if (this.selected.getPeriod() !== 'AM') this.setPeriod('am')
        })
        picker.timeHolder.pm.addEventListener('click', () => {
            if (this.selected.getPeriod() !== 'PM') this.setPeriod('pm')
        })
        picker.timeHolder.hour.addEventListener('click', () => {
            if (this.activeView !== 'hours') this.switchView('hours')
        })
        picker.timeHolder.minute.addEventListener('click', () => {
            if (this.activeView !== 'minutes') this.switchView('minutes')
        })

        picker.clockHolder.buttonsHolder.btnOk.addEventListener('click', () => {
            const selected = this.selected

            // the input may have been disabled while the picker was open
            if (this.isInputDisabled()) return this.hide()

            // with a `'now'` limit the time may have become disabled since OK was last updated
            if (this.isDisabled(selected.getHour(), selected.getMinutes(), false)) return this.updateOk()

            this.setValue(selected)

            const formatted = this.getFormattedTime()

            this.triggerChange({ time: formatted.time, value: formatted.value })
            this.hide()
        })

        picker.clockHolder.buttonsHolder.btnCancel.addEventListener('click', () => this.hide())

        if (this.config.clearBtn) {
            picker.clockHolder.buttonsHolder.btnClear.addEventListener('click', () => {
                if (this.isInputDisabled()) return this.hide()

                this.input.value = ''
                setAttributes(this.input, { value: '', 'data-time': null })

                this.triggerChange({ time: null, value: '' })
                this.hide()
            })
        }

        this.input.addEventListener('keydown', this.onInputKeydown)
        this.input.addEventListener('click', this.onInputClick)

        const initial = this.input.value !== '' ? this.parseTime(this.input.value) : null

        if (initial && initial.isValid()) this.setValue(initial)
        else this.time = this.getDefaultTime()

        this.resetSelected()
        this.switchView(this.activeView)

        this.emit('ready')
    }

    /**
     * Sets the hour value of the selected time
     * @param hour Hour value (0 - 23)
     */
    setHour(hour: number): void {
        if (hour === undefined) throw new Error('Expecting a value.')

        const is12Hour = !this.config.is24hour

        this.selected.setHour(hour)

        const selectedH = this.selected.getHour(is12Hour)

        this.timepicker.timeHolder.hour.textContent = pad(selectedH)

        this.timepicker.clockHolder.clock.hours.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(div => {
            toggleClass(div, 'active', Number(div.dataset.hour) === selectedH)
        })
        this.updateOk()
    }

    /**
     * Sets the minute value of the selected time
     * @param minute Minute value (0 - 59)
     */
    setMinute(minute: number): void {
        if (minute === undefined) throw new Error('Expecting a value.')

        const value = Number(minute)

        this.selected.setMinutes(value)
        this.timepicker.timeHolder.minute.textContent = pad(value)

        this.timepicker.clockHolder.clock.minutes.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(div => {
            toggleClass(div, 'active', Number(div.dataset.minute) === value)
        })
        this.updateOk()
    }

    /**
     * Sets the time period of the selected time
     * @param period Period value (`am`/`pm`, case-insensitive)
     */
    setPeriod(period: Period | Lowercase<Period>): void {
        if (period === undefined) throw new Error('Expecting a value.')

        if (this.selected.getPeriod() !== period.toUpperCase()) this.selected.invert()

        const selectedPeriod = this.selected.getPeriod()

        this.setDisabled(this.activeView)
        toggleClass(this.timepicker.timeHolder.am, 'active', selectedPeriod === 'AM')
        toggleClass(this.timepicker.timeHolder.pm, 'active', selectedPeriod === 'PM')
    }

    /**
     * Sets the value of the time picker
     * @param value Time string (in `format`) or Time object
     */
    setValue(value: string | Time): void {
        if (value === undefined) throw new Error('Expecting a value.')

        const time = typeof value === 'string' ? this.parseTime(value) : value

        if (!time.isValid()) throw new Error(`Invalid time value: ${String(value)}`)

        this.time = new Time(time.hour, time.minute)

        const formatted = this.getFormattedTime()

        this.input.value = formatted.value
        setAttributes(this.input, { value: formatted.value, 'data-time': formatted.time })
    }

    /**
     * Sets the minimum time constraint
     * @param time Minimum time (in `format`), `'now'`, or `null` to remove
     */
    setMinTime(time: string | null | undefined): void {
        this.minTime = time
        this.setDisabled(this.activeView)
    }

    /**
     * Sets the maximum time constraint
     * @param time Maximum time (in `format`), `'now'`, or `null` to remove
     */
    setMaxTime(time: string | null | undefined): void {
        this.maxTime = time
        this.setDisabled(this.activeView)
    }

    /**
     * Sets the enabled and disabled time ranges, replacing the current ones
     * @param ranges Time ranges (in `format`), or `null` to remove
     */
    setTimeRanges(ranges: TimeRange[] | null | undefined): void {
        const toMinutes = (value: string): number => {
            const time = this.parseTime(value)

            if (!time.isValid()) throw new Error(`Invalid time in timeRanges: ${value}`)

            return time.hour * 60 + time.minute
        }

        this.ranges = (ranges || []).map(({ from, to, enabled = true }) =>
            ({ from: toMinutes(from), to: toMinutes(to), enabled }))
        this.setDisabled(this.activeView)
    }

    /**
     * Sets the hours between selectable hours
     * @param interval Whole number of at least 1
     */
    setHourInterval(interval: number): void {
        if (!Number.isInteger(interval) || interval < 1) throw new Error('hourInterval must be a whole number of at least 1.')

        this.hourInterval = interval
        this.setDisabled(this.activeView)
    }

    /**
     * Sets the minutes between selectable minutes
     * @param interval Whole number of at least 1
     */
    setMinuteInterval(interval: number): void {
        if (!Number.isInteger(interval) || interval < 1) throw new Error('minuteInterval must be a whole number of at least 1.')

        this.minuteInterval = interval
        this.setDisabled(this.activeView)
    }

    /**
     * Determines if the given time is disabled
     * @param hour Hour value
     * @param minute Minute value
     * @param renderMode `true` if called upon rendering; `false` otherwise
     */
    isDisabled(hour: number, minute: number, renderMode: boolean): boolean {
        const { hourInterval, minuteInterval } = this

        // an hour digit is disabled only if none of its minutes can be selected
        if (renderMode && this.activeView === 'hours') {
            for (let m = 0; m < 60; m += minuteInterval) {
                if (!this.isDisabled(hour, m, false)) return false
            }

            return true
        }

        if (hour % hourInterval !== 0 || minute % minuteInterval !== 0) return true

        const time = hour * 60 + minute

        const toMinutes = (constraint: string | null | undefined): number | null => {
            if (!constraint) return null

            const t = constraint === 'now' ? this.getSystemTime() : this.parseTime(constraint)

            return t.isValid() ? t.hour * 60 + t.minute : null
        }

        const min = toMinutes(this.minTime), max = toMinutes(this.maxTime)

        if ((min !== null && time < min) || (max !== null && time > max)) return true

        const matches = this.ranges.filter(({ from, to }) =>
            from <= to ? time >= from && time <= to : time >= from || time <= to)

        return matches.some(range => !range.enabled)
            || (matches.length === 0 && this.ranges.some(range => range.enabled))
    }

    /**
     * Resets the selected time to the committed time value
     */
    resetSelected(): void {
        this.setHour(this.time.hour)
        this.setMinute(this.time.minute)
        this.setPeriod(this.time.getPeriod())
    }

    /**
     * Returns the committed time formatted with `timeFormat` (`time`) and `format` (`value`)
     */
    getFormattedTime(): { time: string, value: string } {
        return {
            time: this.time.format(this.config.timeFormat, false),
            value: this.time.format(this.config.format, this.config.hourPadding)
        }
    }

    /**
     * Returns the current client (system) time
     */
    getSystemTime(): Time {
        const now = new Date()

        return new Time(now.getHours(), now.getMinutes())
    }

    /**
     * Returns the time an empty input opens with: the first selectable time from now on, continuing past midnight
     */
    private getDefaultTime(): Time {
        const now = this.getSystemTime()

        for (let i = 0; i < 1440; i++) {
            const minutes = (now.hour * 60 + now.minute + i) % 1440,
                time = new Time(Math.floor(minutes / 60), minutes % 60)

            if (!this.isDisabled(time.hour, time.minute, false)) return time
        }

        return now
    }

    /**
     * Parses the given time string into a Time object
     * @param time Time value
     * @param format Time format; defaults to the `format` configuration
     */
    parseTime(time: string, format: string = this.config.format): Time {
        return parseTime(time, format, this.config.hourPadding)
    }

    /**
     * Shows the time picker
     */
    show(): void {
        if (this.isInputDisabled()) return

        if (this.input.value === '') this.time = this.getDefaultTime()

        this.resetSelected()

        const { overlay, wrapper } = this.timepicker

        document.body.setAttribute('mdtimepicker-display', 'on')

        wrapper.classList.add('animate')
        overlay.classList.remove('hidden')
        overlay.classList.add('animate')

        clearTimeout(this.visibilityTimeout)
        this.visibilityTimeout = setTimeout(() => {
            overlay.classList.remove('animate')
            wrapper.classList.remove('animate')
            wrapper.focus()

            this.visible = true
            this.input.blur()

            this.emit('shown')
        }, 10)
    }

    /**
     * Hides the time picker
     */
    hide(): void {
        const { overlay, wrapper } = this.timepicker

        if (overlay.classList.contains('hidden')) return

        overlay.classList.add('animate')
        wrapper.classList.add('animate')

        clearTimeout(this.visibilityTimeout)
        this.visibilityTimeout = setTimeout(() => {
            this.switchView('hours')
            overlay.classList.add('hidden')
            overlay.classList.remove('animate')
            wrapper.classList.remove('animate')

            document.body.removeAttribute('mdtimepicker-display')

            this.visible = false
            this.input.focus()

            this.emit('hidden')
        }, HIDE_ANIM_SPEED)
    }

    /**
     * Removes the time picker and restores the input element
     */
    destroy(): void {
        clearTimeout(this.hTimeout)
        clearTimeout(this.mTimeout)
        clearTimeout(this.visibilityTimeout)

        if (!this.timepicker.overlay.classList.contains('hidden'))
            document.body.removeAttribute('mdtimepicker-display')

        this.input.readOnly = this.wasReadOnly
        this.input.removeEventListener('click', this.onInputClick)
        this.input.removeEventListener('keydown', this.onInputKeydown)
        this.timepicker.overlay.remove()

        this.darkQuery?.removeEventListener('change', this.onSchemeChange)
        this.darkQuery = null

        delete this.input[MDTP_DATA]
    }

    /**
     * Builds the time picker elements
     */
    private setup(): HTMLDivElement {
        const picker = this.timepicker, wrapper = picker.wrapper,
            time = picker.timeHolder, clock = picker.clockHolder,
            is24hour = this.config.is24hour

        time.wrapper.append(time.headline, time.hour, time.dots, time.minute)

        if (!is24hour) {
            time.am_pm.append(time.am, time.pm)
            time.wrapper.appendChild(time.am_pm)
        }
        wrapper.appendChild(time.wrapper)

        // Setup hours
        const hours = is24hour ? 24 : 12

        for (let i = 0; i < hours; i++) {
            const value = i + 1,
                deg = ((HOUR_START_DEG + (i * HOUR_DEG_INCR)) % END_DEG) - (is24hour && value < 13 ? 15 : 0),
                is24 = value === 24,
                hour = createElem('div', { class: `mdtp__digit rotate-${deg}`, 'data-hour': is24 ? 0 : value }),
                hourInner = createElem('span', null, is24 ? '00' : value)

            hour.appendChild(hourInner)

            if (is24hour && value < 13) hour.classList.add('inner--digit')

            // a rotation of 90deg points the digit's arm at 12 o'clock
            this.hourPositions.push({
                digit: is24 ? 0 : value,
                angle: (deg - 90 + END_DEG) % END_DEG,
                inner: is24hour && value < 13
            })

            clock.clock.hours.appendChild(hour)
        }

        // Setup minutes
        for (let i = 0; i < 60; i++) {
            const deg = (MIN_START_DEG + (i * MIN_DEG_INCR)) % END_DEG,
                minute = createElem('div', { class: `mdtp__digit rotate-${deg}`, 'data-minute': i }),
                minuteInner = createElem('span')

            minute.appendChild(minuteInner)

            if (i % 5 === 0) {
                minute.classList.add('marker')
                minuteInner.textContent = pad(i)
            }

            clock.clock.minutes.appendChild(minute)
        }

        // Setup clock
        this.bindClockPointer()

        clock.clock.wrapper.append(clock.clock.dot, clock.clock.hours, clock.clock.minutes)
        clock.wrapper.appendChild(clock.clock.wrapper)

        // Setup buttons
        if (this.config.clearBtn) clock.buttonsHolder.wrapper.appendChild(clock.buttonsHolder.btnClear)

        clock.buttonsHolder.wrapper.append(clock.buttonsHolder.btnCancel, clock.buttonsHolder.btnOk)
        clock.wrapper.appendChild(clock.buttonsHolder.wrapper)
        wrapper.appendChild(clock.wrapper)

        // Setup theme
        wrapper.dataset.theme = this.input.dataset.theme || this.config.theme
        this.setupDarkMode()

        picker.overlay.appendChild(wrapper)

        return picker.overlay
    }

    /**
     * Applies dark mode; with `'auto'`, follows the system color scheme as it changes
     */
    private setupDarkMode(): void {
        const attr = this.input.dataset.darkMode,
            // `data-dark-mode` and `data-dark-mode="true"` turn it on, `"false"` off, `"auto"` follows the system
            mode = attr === undefined ? this.config.darkMode : attr === 'auto' ? 'auto' : attr !== 'false'

        if (mode !== 'auto') return toggleClass(this.timepicker.wrapper, 'mdtp--dark', mode)

        // without matchMedia (old or non-browser environments) stay light
        if (typeof window.matchMedia !== 'function') return

        this.darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
        toggleClass(this.timepicker.wrapper, 'mdtp--dark', this.darkQuery.matches)
        this.darkQuery.addEventListener('change', this.onSchemeChange)
    }

    /**
     * Greys out OK while the selected time is disabled
     */
    private updateOk(): void {
        toggleClass(this.timepicker.clockHolder.buttonsHolder.btnOk, 'button--disabled',
            this.isDisabled(this.selected.hour, this.selected.minute, false))
    }

    /**
     * Sets the disabled digits of the clock, and the OK button
     * @param view View name
     */
    private setDisabled(view: TimePickerView): void {
        const clock = this.timepicker.clockHolder.clock

        if (view === 'hours') {
            clock.hours.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(hour => {
                const time = new Time(Number(hour.dataset.hour), 0)

                if (!this.config.is24hour && this.selected.getPeriod() !== time.getPeriod()) time.invert()

                toggleClass(hour, 'digit--disabled', this.isDisabled(time.getHour(), 0, true))
            })
        } else {
            clock.minutes.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(minute => {
                const value = Number(minute.dataset.minute)

                toggleClass(minute, 'digit--skipped', value % this.minuteInterval !== 0)
                toggleClass(minute, 'digit--disabled', this.isDisabled(this.selected.getHour(), value, true))
            })
        }

        this.updateOk()
    }

    /**
     * Switches the time picker view (screen)
     * @param view View name
     */
    private switchView(view: TimePickerView): void {
        const { timeHolder, clockHolder } = this.timepicker,
            { hours, minutes } = clockHolder.clock

        this.activeView = view
        this.setDisabled(view)

        toggleClass(timeHolder.hour, 'active', view === 'hours')
        toggleClass(timeHolder.minute, 'active', view === 'minutes')

        hours.classList.add('animate')
        if (view === 'hours') hours.classList.remove('hidden')

        clearTimeout(this.hTimeout)
        this.hTimeout = setTimeout(() => {
            if (view !== 'hours') hours.classList.add('hidden')
            hours.classList.remove('animate')
        }, view === 'hours' ? 20 : VIEW_ANIM_SPEED)

        minutes.classList.add('animate')
        if (view === 'minutes') minutes.classList.remove('hidden')

        clearTimeout(this.mTimeout)
        this.mTimeout = setTimeout(() => {
            if (view !== 'minutes') minutes.classList.add('hidden')
            minutes.classList.remove('animate')
        }, view === 'minutes' ? 20 : VIEW_ANIM_SPEED)
    }

    /**
     * Triggers the change events on the input element and the `timeChanged` callback
     * @param data Event data
     */
    private triggerChange(data: TimeChangedData): void {
        triggerChange(this.input, data)

        this.config.events.timeChanged?.call(this, data, this)
    }

    /**
     * Lets the user press, or press and drag, anywhere on the clock face to move the hand;
     * the hours view switches to minutes when the pointer is released, as a click on an hour does
     */
    private bindClockPointer(): void {
        const face = this.timepicker.clockHolder.clock.wrapper

        face.addEventListener('pointerdown', (e: PointerEvent) => {
            if (e.button !== 0 || this.dragPointer !== null) return

            e.preventDefault()

            this.dragPointer = e.pointerId
            this.dragSelected = false
            face.classList.add('dragging')

            // keep receiving moves when the pointer leaves the clock face
            if (typeof face.setPointerCapture === 'function' && e.pointerId !== undefined) {
                try { face.setPointerCapture(e.pointerId) } catch { /* pointer already released */ }
            }

            this.selectAt(e)
        })

        face.addEventListener('pointermove', (e: PointerEvent) => {
            if (e.pointerId === this.dragPointer) this.selectAt(e)
        })

        face.addEventListener('pointerup', (e: PointerEvent) => {
            if (e.pointerId !== this.dragPointer) return

            this.selectAt(e)
            this.endDrag()

            if (this.activeView === 'hours' && this.dragSelected) this.switchView('minutes')
        })

        face.addEventListener('pointercancel', (e: PointerEvent) => {
            if (e.pointerId === this.dragPointer) this.endDrag()
        })
    }

    private endDrag(): void {
        this.dragPointer = null
        this.timepicker.clockHolder.clock.wrapper.classList.remove('dragging')
    }

    /**
     * Selects the hour or minute under the pointer; disabled values are skipped so the hand stays on the last valid one
     * @param e Pointer event
     */
    private selectAt(e: MouseEvent): void {
        const rect = this.timepicker.clockHolder.clock.wrapper.getBoundingClientRect(),
            dx = e.clientX - (rect.left + rect.width / 2),
            dy = e.clientY - (rect.top + rect.height / 2),
            distance = Math.sqrt(dx * dx + dy * dy)

        // too close to the centre to tell the direction
        if (distance < rect.width * 0.05) return

        // clockwise angle from 12 o'clock
        const angle = (Math.atan2(dx, -dy) * 180 / Math.PI + END_DEG) % END_DEG

        if (this.activeView === 'hours') {
            // in 24-hour mode the inner ring holds 1 - 12: outer digits sit at 50% of the width minus 32px,
            // inner ones at 36% minus 24px; split the rings halfway between the two
            const inner = this.config.is24hour && distance < rect.width * 0.43 - 28,
                digit = this.nearestHourDigit(angle, inner)

            if (digit === null) return

            const hour = this.toHourValue(digit)

            if (this.isDisabled(hour, 0, true)) return
            if (hour !== this.selected.hour) this.setHour(hour)
        } else {
            const interval = this.minuteInterval,
                nearest = Math.round(angle / MIN_DEG_INCR / interval) * interval,
                minute = nearest < 60 ? nearest : 0

            if (this.isDisabled(this.selected.getHour(), minute, true)) return
            if (minute !== this.selected.minute) this.setMinute(minute)
        }

        this.dragSelected = true
    }

    /**
     * Returns the hour digit closest to the given angle
     * @param angle Clockwise angle from 12 o'clock
     * @param inner `true` to look in the inner (24-hour) ring
     */
    private nearestHourDigit(angle: number, inner: boolean): number | null {
        let nearest: number | null = null, best = Infinity

        this.hourPositions.forEach(position => {
            if (position.inner !== inner) return

            const diff = Math.abs(position.angle - angle), gap = Math.min(diff, END_DEG - diff)

            if (gap < best) {
                best = gap
                nearest = position.digit
            }
        })

        return nearest
    }

    /**
     * Converts a clock digit to a 0 - 23 hour, using the selected period in 12-hour mode
     * @param digit Hour digit as shown on the clock
     */
    private toHourValue(digit: number): number {
        if (this.config.is24hour) return digit

        const period = this.selected.getPeriod()

        return (digit + ((period === 'PM' && digit < 12) || (period === 'AM' && digit === 12) ? 12 : 0)) % 24
    }

    /**
     * `true` if the input is disabled, directly or through a disabled `<fieldset>`
     */
    private isInputDisabled(): boolean {
        return this.input.disabled || this.input.matches(':disabled')
    }

    /**
     * Calls a lifecycle callback
     * @param name Callback name
     */
    private emit(name: Exclude<keyof TimePickerEvents, 'timeChanged'>): void {
        this.config.events[name]?.call(this, this)
    }
}
