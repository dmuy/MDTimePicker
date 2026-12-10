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

## Upgrading from v2
* The `timechanged` event is now dispatched on the input (v2 dispatched `datechanged`), with the data on `event.detail` and on `event.data`. The `change` event now bubbles, and the `onchange` event is no longer dispatched.
* The Vue 3 plugin's `<mdtimepicker>` component and `v-mdtimepicker` directive now work as they do in Vue 2.
* Callbacks passed via the Vue component's `options.events` are no longer dropped.
* Clearing the value removes the `data-time` attribute instead of setting it to `"null"`.
* Calling an unknown method name (`mdtimepicker(el, 'nope')`) throws instead of failing with a `TypeError`. Internal methods (`_switchView`, etc.) are no longer callable this way.
* `is24hour` set through `mdtimepicker.defaults()` now also defaults `format` to `hh:mm`.
* Internet Explorer is no longer supported.

## Development
```sh
npm install
npm run typecheck
npm test
npm run build        # JS, type definitions and CSS
npm run build-theme  # custom theme from src/themes/_format.scss
```

## Screenshots
![alt text](https://i.imgur.com/M7Jb5H3.png "TimePicker: Hour")
![alt text](https://i.imgur.com/LmIkHoU.png "TimePicker: Minute")
![alt text](https://i.imgur.com/WyS2aHd.png "TimePicker: Dark")
![alt text](https://i.imgur.com/kNqqKMZ.png "TimePicker: 24-hour mode")
