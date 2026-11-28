<template>
  <span class="text-editable">
    <span v-if="!isEditing" @dblclick="edit(true)">{{ props.prefix }}{{ model }}</span>
    <q-btn v-if="!isEditing && model===null" color="primary" @click="edit(true)">Editer</q-btn>
    <q-input
        v-if="isEditing"
        ref="textField"
        v-model="model"
        autofocus
        dense
        :prefix="props.prefix"
        :label="props.label"
        @input="$emit('input', $event)"
        @keyup.enter="update"
        @blur="updateBlur"
        outlined
    />
    <span class="q-pl-xs">
      <q-icon v-if="isEditAllowed" name="edit" size="xs" class="cursor-pointer" @click="edit(true)"/>
    </span>
    <q-btn v-if="isEditing" label="OK" @click="update"/>
  </span>
</template>

<script lang="ts" setup>
const props = defineProps({
  value: {
    type: [String, Number]
  },
  label: {
    type: String
  },
  prefix: {
    type: String, default: ''
  },
  isEditAllowed: {
    type: Boolean,
    default: true
  }
});

const model = ref(props.value);

const emits = defineEmits(['save']);

const isEditing = ref(false);

function update(e: any) {
  e.preventDefault();
  isEditing.value = false;
  emits('save', model.value);
}

function updateBlur() {
  isEditing.value = false;
  emits('save', model.value);
}

function edit(isEditingParam = true) {
  if (props.isEditAllowed) {
    isEditing.value = isEditingParam;
  }
}
</script>

<style scoped>
pre {
  white-space: pre-wrap; /* Since CSS 2.1 */
  white-space: -moz-pre-wrap; /* Mozilla, since 1999 */
  white-space: -pre-wrap; /* Opera 4-6 */
  white-space: -o-pre-wrap; /* Opera 7 */
  word-wrap: break-word; /* Internet Explorer 5.5+ */
}
</style>
