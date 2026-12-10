import type { TimePickerOptions } from './types.js';
/** The parts of the Vue 2 constructor the plugin uses */
export interface Vue2Constructor {
    component(name: string, definition: object): unknown;
    directive(name: string, definition: object): unknown;
}
/**
 * Vue 2 plugin; registers the `<mdtimepicker />` component and the `v-mdtimepicker` directive
 */
declare const plugin: {
    install(Vue: Vue2Constructor, options?: TimePickerOptions): void;
};
export default plugin;
