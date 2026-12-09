<script setup lang="ts">
import { VueDatePicker } from '@vuepic/vue-datepicker'
import { computed, ref } from 'vue'

import { useSettingsStore } from '@/commons/store'
import {
  formatClientDate,
  getDatepickerLocale,
  parseClientDate,
  toDatepickerInputFormat,
} from '@/commons/utils/dateFormat'
import { getWeekStartsOn } from '@/commons/utils/weekStartsOn'

import '@vuepic/vue-datepicker/dist/main.css'

const props = withDefaults(
  defineProps<{
    modelValue: string
    dateFormat?: string
    inputId?: string
    disabled?: boolean
    /** Plain text input is not editable; date changes only via the picker (legacy autoresponder). */
    readonly?: boolean
    /**
     * Plain variant only. When false, hides `.ui-datepicker-trigger` and opens the calendar on
     * focus/mousedown of the input itself (legacy autoresponder: showOn focus, no button).
     */
    showTrigger?: boolean
    teleport?: boolean | string
    /** `plain` — borderless inline input with external calendar trigger; `bordered` — standard framed input. */
    inputVariant?: 'bordered' | 'plain'
    /** Plain variant input class list (legacy schedule popup uses `input input_date`). */
    inputClass?: string
    /** Legacy jQuery UI `firstDay` / CalendarWebclient.getWeekStartsOn(). */
    weekStartsOn?: number
  }>(),
  {
    modelValue: '',
    disabled: false,
    readonly: false,
    showTrigger: true,
    teleport: true,
    inputVariant: 'bordered',
    inputClass: 'date input',
    weekStartsOn: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  enter: []
  focus: []
  blur: []
}>()

const settingsStore = useSettingsStore()
const pickerRef = ref<InstanceType<typeof VueDatePicker> | null>(null)
const plainInputRef = ref<HTMLInputElement | null>(null)

const pickerUi = { menu: 'app-date-picker-menu' }
const resolvedDateFormat = computed(
  () =>
    props.dateFormat ??
    settingsStore.getString('CoreWebclient.DateFormat', 'MM/DD/YYYY'),
)

const datepickerInputFormat = computed(() => toDatepickerInputFormat(resolvedDateFormat.value))

const locale = computed(() =>
  getDatepickerLocale(
    typeof settingsStore.get('Core.Language') === 'string'
      ? (settingsStore.get('Core.Language') as string)
      : 'English',
  ),
)

const resolvedWeekStartsOn = computed(() => {
  if (props.weekStartsOn !== undefined) {
    return props.weekStartsOn
  }

  return Number(getWeekStartsOn()) || 0
})

const internalDate = computed({
  get(): Date | null {
    return parseClientDate(props.modelValue, resolvedDateFormat.value)
  },
  set(value: Date | null) {
    emit('update:modelValue', value ? formatClientDate(value, resolvedDateFormat.value) : '')
  },
})

const borderedInputAttrs = computed(() => ({
  id: props.inputId,
  autocomplete: 'off',
  required: false,
  clearable: false,
  alwaysClearable: false,
  hideInputIcon: false,
  inputmode: 'text' as const,
}))

/** Hidden VueDatePicker used only as calendar menu host for the plain variant. */
const plainPickerInputAttrs = computed(() => ({
  clearable: false,
  alwaysClearable: false,
  hideInputIcon: true,
  inputmode: 'none' as const,
}))

function onPlainInput(event: Event): void {
  if (props.readonly) {
    return
  }

  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

function onPlainBlur(event: Event): void {
  emit('blur')

  const rawValue = (event.target as HTMLInputElement).value.trim()
  const parsed = parseClientDate(rawValue, resolvedDateFormat.value)

  if (!parsed) {
    return
  }

  const formatted = formatClientDate(parsed, resolvedDateFormat.value)

  if (formatted !== rawValue) {
    emit('update:modelValue', formatted)
  }
}

function onPlainFocus(): void {
  emit('focus')
}

function openPicker(): void {
  if (props.disabled) {
    return
  }

  pickerRef.value?.openMenu()
}

function onPlainMouseDown(): void {
  openPicker()
}

function onEnter(event: KeyboardEvent): void {
  if (event.key !== 'Enter') {
    return
  }

  event.preventDefault()
  emit('enter')
}

function onTriggerMouseDown(event: MouseEvent): void {
  event.preventDefault()
  plainInputRef.value?.focus()
  openPicker()
}
</script>

<template>
  <div
    v-if="inputVariant === 'plain'"
    class="app-date-picker app-date-picker--plain"
    :class="{ 'app-date-picker--no-trigger': !showTrigger }"
  >
    <input
      :id="inputId"
      ref="plainInputRef"
      :class="inputClass"
      :value="modelValue"
      :disabled="disabled"
      :readonly="readonly"
      spellcheck="false"
      type="text"
      @blur="onPlainBlur"
      @focus="onPlainFocus"
      @input="onPlainInput"
      @keydown="onEnter"
      @mousedown="onPlainMouseDown"
    />
    <button
      v-if="showTrigger"
      type="button"
      class="ui-datepicker-trigger"
      :disabled="disabled"
      tabindex="-1"
      @mousedown="onTriggerMouseDown"
    />
    <span class="app-date-picker__anchor">
      <VueDatePicker
        ref="pickerRef"
        v-model="internalDate"
        :disabled="disabled"
        :formats="{ input: datepickerInputFormat }"
        :input-attrs="plainPickerInputAttrs"
        :locale="locale"
        :teleport="teleport"
        :time-config="{ enableTimePicker: false }"
        :ui="pickerUi"
        :week-start="resolvedWeekStartsOn"
        auto-apply
      />
    </span>
  </div>

  <div v-else class="app-date-picker app-date-picker--bordered" @keydown="onEnter">
    <VueDatePicker
      v-model="internalDate"
      :disabled="disabled"
      :formats="{ input: datepickerInputFormat }"
      :input-attrs="borderedInputAttrs"
      :locale="locale"
      :teleport="teleport"
      :text-input="{ enterSubmit: false }"
      :time-config="{ enableTimePicker: false }"
      :ui="pickerUi"
      :week-start="resolvedWeekStartsOn"
      auto-apply
    />
  </div>
</template>
