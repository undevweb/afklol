<template>
  <q-form @submit="onSubmit">
    <q-banner v-if="response && response.error" class="bg-red">
      {{ response.error }}
    </q-banner>
    <div class="q-gutter-y-lg row column q-mx-auto" style="max-width: 500px;">

      <div v-for="(field,index) in props.fields" :key="`workspace-field${index}`">

        <template v-if="field.type && field.type === 'checkbox'">
          <q-checkbox v-model="model[field.key]" :label="$t(field.label)" :disable="isLoading"/>
        </template>

        <template v-if="field.type && field.type === 'toggle'">
          <q-toggle v-model="model[field.key]" :label="$t(field.label)" color="pink" :disable="isLoading"/>
        </template>

        <template v-else>
          <q-input
              v-model="model[field.key]"
              filled
              outlined
              :label="$t(field.label)"
              :type="field.type ?? 'text'"
              :rules="field.rules ?? []"
              :disable="isLoading"
          >
            <template v-if="field.icon" #prepend>
              <q-icon :name="field.icon"/>
            </template>
          </q-input>
        </template>
      </div>

      <slot :isLoading="isLoading"/>

      <div class="q-pb-md row ">
        <div v-if="showCancelBtn" class="col text-center q-pr-lg">
          <q-btn label="Annuler" type="btn" color="grey" :class="{'full-width' : btnFullWidth}" @click="emit('cancel')"
                 :disable="isLoading"/>
        </div>
        <div class="col text-center">
          <q-btn type="submit" color="primary" :class="{'full-width' : btnFullWidth}" :disable="isLoading">
            <span v-if="!isLoading">{{ $t(labelSubmit) }}</span>
            <q-spinner-oval v-else color="white"/>
          </q-btn>
        </div>
      </div>
    </div>
  </q-form>
</template>
<script lang="ts" setup>
import type PropType from 'vue';
import {Notify} from 'quasar';
import {ref} from '../../../.nuxt/imports';
import type ResponseFormInterface from '~/utils/interfaces/response-form.interface';
import type FieldInterface from '~/utils/interfaces/field.interface';

const emit = defineEmits<{
  (e: 'success', o: Object): void,
  (e: 'cancel'): void,
  (e: 'update:modelValue', o: Object): void,
}>();

const props = defineProps({
  fields: {
    type: Array as PropType<FieldInterface[]>,
    default: null
  },
  modelValue: {
    type: Object,
    default: () => ({})
  },
  post: {
    type: Function,
    default: null
  },
  put: {
    type: Function,
    default: null
  },
  labelSubmit: {
    type: String,
    default: 'form.validate'
  },
  tradPath: {
    type: String,
    default: ''
  },
  showCancelBtn: {
    type: Boolean,
    default: false
  },
  btnFullWidth: {
    type: Boolean,
    default: false
  }
});

const model = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
});

const response = ref<ResponseFormInterface>({
  success: false,
  error: ''
});

const isLoading = ref(false);

async function onSubmit() {

  const obj = toRaw(props.modelValue);
  response.value = (obj.id && obj.id !== null) ? await props.put({...obj}) : await props.post({...obj});
  if (response.value.status && response.value.status === 404) {
    Notify.create({message: 'Item not found', position: 'top', color: 'red'});
    return;
  }

  if (response.value && response.value.success) {
    emit('success', response.value ?? {});
  }
}
</script>
