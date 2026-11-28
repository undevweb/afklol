<template>
    <span class="toggle">
        <span v-if="iconSelected" @click="turn" class="pa-2 grey--text darken-2--text" style="cursor: pointer">
            <q-icon :small="small" :color="color"
                    :name="model ? iconSelected.on : iconSelected.off"/> {{ model ? label.on : label.off }}
        </span>
    </span>
</template>

<script lang="ts" setup>
import {mdiToggleSwitch, mdiToggleSwitchOff} from "@quasar/extras/mdi-v4";

const model = defineModel();
const props = defineProps({
  label: {
    type: Object,
    default: {on: '', off: ''}
  },
  small: {
    type: Boolean
  },
  icon: {
    type: String,
    default: "toggle"
  },
  iconCustom: {
    type: Object
  },
  color: {
    type: String
  }
});

const icons: { [index: string]: { on: string, off: string } } = {
  toggle: {on: mdiToggleSwitch, off: mdiToggleSwitchOff},
  checkbox: {on: "check_box", off: "check_box_outline_blank"},
  radio: {on: "radio_button_checked", off: "radio_button_unchecked"},
  visibility: {on: "visibility", off: "visibility_off"},
}

function turn() {
  model.value = !model.value;
}

const iconSelected = computed(() => props.iconCustom ? props.iconCustom : icons[props.icon]);

</script>

<style scoped>

</style>
