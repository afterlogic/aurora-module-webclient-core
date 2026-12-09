<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label?: string
    disabled?: boolean
    buttonId?: string
  }>(),
  {
    label: '',
    disabled: false,
    buttonId: '',
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

function onClick(event: MouseEvent): void {
  if (props.disabled) {
    return
  }

  emit('click', event)
}
</script>

<template>
  <div class="buttons big_single_button" :class="{ disabled }">
    <span class="button" :id="buttonId || undefined" @click="onClick">
      <slot name="icon" />
      <slot>{{ label }}</slot>
    </span>
    <slot name="extra" />
  </div>
</template>
