MDTimePicker
========
[![vanilla js](https://img.shields.io/npm/dt/@dmuy/timepicker?style=flat-square)](https://www.npmjs.com/package/@dmuy/timepicker)

<a href='https://ko-fi.com/dionleeuy' target='_blank'><img height='36' style='border:0px;height:36px;' src='https://cdn.ko-fi.com/cdn/kofi1.png?v=3' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>

Material design inspired time picker plugin.

## Documentation
* [Installation](https://github.com/dmuy/MDTimePicker/wiki/Installation)
* [Options](https://github.com/dmuy/MDTimePicker/wiki/Options)
  * [Configurations](https://github.com/dmuy/MDTimePicker/wiki/Options#configurations)
    * [Callback Functions](https://github.com/dmuy/MDTimePicker/wiki/Options#callback-functions)
  * [Formatting](https://github.com/dmuy/MDTimePicker/wiki/Options#formatting)
* [Usage](https://github.com/dmuy/MDTimePicker/wiki/Usage)
  * [Min and Max](https://github.com/dmuy/MDTimePicker/wiki/Usage#min-and-max)
  * [Built-in Methods](https://github.com/dmuy/MDTimePicker/wiki/Usage#usable-built-in-methods)
  * [Event Handling](https://github.com/dmuy/MDTimePicker/wiki/Usage#event)
  * [Themes](https://github.com/dmuy/MDTimePicker/wiki/Usage#themes)
* [Usage (Vue)](https://github.com/dmuy/MDTimePicker/wiki/Usage-(Vue))
  * [Nuxt](https://github.com/dmuy/MDTimePicker/wiki/Usage-(Vue)#nuxt)

**[DEMO](https://dmuy.github.io/MDTimePicker/)**

## TypeScript & modules
The library is written in TypeScript and ships its own type definitions.

```ts
import mdtimepicker, { type TimePickerOptions } from '@dmuy/timepicker'
import '@dmuy/timepicker/dist/mdtimepicker.css'

const options: TimePickerOptions = {
    is24hour: true,
    events: {
        timeChanged(data) { console.log(data.time, data.value) }
    }
}

mdtimepicker('#picker', options)
mdtimepicker('#picker', 'setValue', '13:30')
```

| Build | File |
| --- | --- |
| ES module (bundlers, `import`) | `dist/mdtimepicker.mjs` |
| UMD (`<script>`, `require()`) | `dist/mdtimepicker.js`, `dist/mdtimepicker.min.js` |
| Vue 2 plugin | `@dmuy/timepicker/vue-timepicker` |
| Vue 3 plugin | `@dmuy/timepicker/vue3-timepicker` (also exports `MdTimePicker` and `vMdTimePicker`) |

## Time ranges and intervals
`timeRanges` enables or disables parts of the day. Times are written in the picker's `format`, and both ends are included:

```js
mdtimepicker('#picker', {
    timeRanges: [
        { from: '9:00 AM', to: '1:00 PM', enabled: true },
        { from: '1:01 PM', to: '2:00 PM', enabled: false },
        { from: '2:01 PM', to: '6:00 PM', enabled: true }
    ]
})
```

* `enabled` defaults to `true`.
* With at least one enabled range, every time outside the enabled ranges is disabled. With only disabled ranges, every other time stays enabled.
* Where ranges overlap, the disabled one wins. `minTime` and `maxTime` still apply.
* A range that ends before it starts runs past midnight (`10:00 PM` to `2:00 AM`).

`hourInterval` and `minuteInterval` set the steps between selectable values. Both default to `1`:

```js
mdtimepicker('#picker', { minuteInterval: 5 })                  // 1:00, 1:05, 1:10, ...
mdtimepicker('#other', { hourInterval: 2, minuteInterval: 30 }) // 12:00 AM, 12:30 AM, 2:00 AM, ...
```

Hours count from midnight and minutes from the start of the hour. An empty input opens on the first selectable time from now. **OK** is greyed out while the selected time is disabled.

To change them later, call the matching method. The Vue components have the same methods:

```js
mdtimepicker('#picker', 'setTimeRanges', [{ from: '8:00 AM', to: '12:00 PM' }]) // replaces all ranges; null removes them
mdtimepicker('#picker', 'setHourInterval', 2)
mdtimepicker('#picker', 'setMinuteInterval', 15)
```

The input keeps its current value, even if the new settings no longer allow it.

## Theming
The picker follows the Material 3 time picker. Built-in themes: `blue` (default), `red`, `green`, `teal`, `purple` (the Material 3 baseline palette) and `indigo`.

Every theme has a dark variant, turned on with the `darkMode` option or per input with the `data-dark-mode` attribute (`data-dark-mode="false"` turns it off). Set either to `'auto'` to follow the system setting (`prefers-color-scheme`), switching live when it changes:

```js
mdtimepicker('#picker', { theme: 'teal', darkMode: true })
mdtimepicker('#other', { theme: 'teal', darkMode: 'auto' })
```

```html
<input class="mdtimepicker-input" data-theme="teal" data-dark-mode>
<input class="mdtimepicker-input" data-theme="teal" data-dark-mode="auto">
```

The picker's colors are CSS custom properties, so a theme can also be written in plain CSS:

```css
.mdtp__wrapper[data-theme='brand'] {
    --mdtp-primary: #00639b;              /* hand, selected digit, buttons */
    --mdtp-on-primary: #fff;
    --mdtp-primary-container: #cde5ff;    /* active hour/minute box */
    --mdtp-on-primary-container: #001d32;
    --mdtp-period: #e6f0fa;               /* selected AM/PM */
    --mdtp-on-period: #001d32;
    --mdtp-surface: #eef1f6;              /* dialog */
    --mdtp-surface-highest: #e1e2e8;      /* dial, inactive hour/minute box */
    --mdtp-on-surface: #1a1c1e;
    --mdtp-on-surface-variant: #42474e;
    --mdtp-error: #ba1a1a;                /* Clear button */
}
```

Any property left out falls back to the default palette. Dark mode adds the `mdtp--dark` class to the wrapper, so a theme's dark variant goes in a `.mdtp__wrapper[data-theme='brand'].mdtp--dark` rule. To derive a theme, light and dark, from a single color with Sass instead, edit `src/themes/_format.scss` and run `npm run build-theme`.

## Upgrading from v2
* The `timechanged` event is now dispatched on the input (v2 dispatched `datechanged`), with the data on `event.detail` and on `event.data`. The `change` event now bubbles, and the `onchange` event is no longer dispatched.
* The Vue 3 plugin's `<mdtimepicker>` component and `v-mdtimepicker` directive now work as they do in Vue 2.
* Callbacks passed via the Vue component's `options.events` are no longer dropped.
* Clearing the value removes the `data-time` attribute instead of setting it to `"null"`.
* Calling an unknown method name (`mdtimepicker(el, 'nope')`) throws instead of failing with a `TypeError`. Internal methods (`_switchView`, etc.) are no longer callable this way.
* `is24hour` set through `mdtimepicker.defaults()` now also defaults `format` to `hh:mm`.
* Internet Explorer is no longer supported.
* The `dark` theme is replaced by the `darkMode` option, which works with any theme. `theme: 'dark'` still works and gives the default palette in dark mode.
* The picker now follows the Material 3 design: a "Select time" headline, hour and minute input boxes, an AM/PM selector beside them (no longer inside the dial), a larger dial, and "Cancel" / "OK" buttons in sentence case. The hour in the header is always zero-padded. Custom theme CSS written for v2 needs to be rewritten with the `--mdtp-*` properties above.

## Development
```sh
npm install
npm run typecheck
npm test
npm run build        # JS, type definitions and CSS
npm run build-theme  # custom theme from src/themes/_format.scss
```

## Screenshots
<img width="322" alt="TimePicker: Hour" src="https://github.com/user-attachments/assets/0a330275-a5b2-4d42-bb1f-8cfe2ec0baf5" />
<img width="322" alt="TimePicker: Minute" src="https://github.com/user-attachments/assets/ffbb695e-4eb7-47d4-8ef2-0383279cebbe" />
<img width="322" alt="TimePicker: Dark" src="https://github.com/user-attachments/assets/59a902d0-e64c-4cb4-a2de-de4386484761" />
<img width="322" alt="TimePicker: 24-hour mode" src="https://github.com/user-attachments/assets/11397578-4f18-40c0-9f46-034815f3b780" />
