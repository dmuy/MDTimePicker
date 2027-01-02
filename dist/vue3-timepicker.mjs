/*!DO NOT REMOVE!
 * MDTimePicker 3.1.0 plugin
 * https://dmuy.github.io/MDTimePicker/
 *
 * Author: Dionlee Uy
 * Email: dionleeuy@gmail.com
 */
import { defineComponent, h } from 'vue';
import { m as mdtimepicker, w as withoutUndefined } from './chunks/mdtimepicker.mjs';

var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
const MdTimePicker = defineComponent({
  name: "MdTimePicker",
  props: {
    options: { type: Object, default: void 0 },
    ready: { type: Function, default: void 0 },
    timeChanged: { type: Function, default: void 0 },
    shown: { type: Function, default: void 0 },
    hidden: { type: Function, default: void 0 }
  },
  emits: ["timechanged"],
  methods: {
    setValue(value) {
      mdtimepicker(this.$el, "setValue", value);
    },
    setMinTime(value) {
      mdtimepicker(this.$el, "setMinTime", value);
    },
    setMaxTime(value) {
      mdtimepicker(this.$el, "setMaxTime", value);
    },
    setTimeRanges(ranges) {
      mdtimepicker(this.$el, "setTimeRanges", ranges);
    },
    setHourInterval(interval) {
      mdtimepicker(this.$el, "setHourInterval", interval);
    },
    setMinuteInterval(interval) {
      mdtimepicker(this.$el, "setMinuteInterval", interval);
    },
    show() {
      mdtimepicker(this.$el, "show");
    },
    hide() {
      mdtimepicker(this.$el, "hide");
    },
    destroy() {
      mdtimepicker(this.$el, "destroy");
    }
  },
  mounted() {
    const options = this.options || {};
    mdtimepicker(this.$el, __spreadProps(__spreadValues({}, options), {
      events: __spreadValues(__spreadValues({}, options.events), withoutUndefined({ ready: this.ready, timeChanged: this.timeChanged, shown: this.shown, hidden: this.hidden }))
    }));
  },
  beforeUnmount() {
    this.destroy();
  },
  render() {
    return h("input", {
      type: "text",
      onTimechanged: (e) => this.$emit("timechanged", e)
    });
  }
});
const vMdTimePicker = {
  mounted(el, binding) {
    mdtimepicker(el, binding.value);
  },
  beforeUnmount(el) {
    mdtimepicker(el, "destroy");
  }
};
const plugin = {
  install(app, options) {
    if (options) mdtimepicker.defaults(options);
    app.component("mdtimepicker", MdTimePicker);
    app.directive("mdtimepicker", vMdTimePicker);
  }
};

export { MdTimePicker, plugin as default, vMdTimePicker };
