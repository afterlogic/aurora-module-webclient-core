<script setup lang="ts">
import { onUnmounted, ref } from 'vue'

export interface BigSingleDropdownItem {
  id: string
  label: string
  disabled?: boolean
  testId?: string
}

const props = withDefaults(
  defineProps<{
    label?: string
    disabled?: boolean
    items?: BigSingleDropdownItem[]
  }>(),
  {
    label: '',
    disabled: false,
    items: () => [],
  },
)

const emit = defineEmits<{
  select: [itemId: string]
}>()

const isMenuOpen = ref(false)
const rootRef = ref<HTMLElement | null>(null)

let documentClickListener: ((event: MouseEvent) => void) | null = null

function detachDocumentClickListener(): void {
  if (documentClickListener) {
    document.removeEventListener('click', documentClickListener)
    documentClickListener = null
  }
}

function setMenuOpen(value: boolean): void {
  if (props.disabled) {
    return
  }

  isMenuOpen.value = value

  if (!value) {
    detachDocumentClickListener()
    return
  }

  window.setTimeout(() => {
    documentClickListener = (event: MouseEvent) => {
      const root = rootRef.value

      if (root && !root.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('click', documentClickListener)
  }, 0)
}

function toggleMenu(event: MouseEvent): void {
  if (props.disabled) {
    return
  }

  event.stopPropagation()
  setMenuOpen(!isMenuOpen.value)
}

function onItemClick(item: BigSingleDropdownItem, event: MouseEvent): void {
  event.stopPropagation()

  if (item.disabled || props.disabled) {
    return
  }

  emit('select', item.id)
  setMenuOpen(false)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    setMenuOpen(false)
  }
}

onUnmounted(() => {
  detachDocumentClickListener()
})
</script>

<template>
  <span
    ref="rootRef"
    class="buttons big_single_button"
    :class="{ disabled, expand: isMenuOpen }"
    @click="toggleMenu"
    @keydown="onKeydown"
  >
    <span class="control button">
      <slot name="label">{{ label }}</slot>
      <span class="icon arrow"></span>
      <span class="dropdown button_dropdown" :class="{ expand: isMenuOpen }">
        <span class="dropdown_helper">
          <span class="dropdown_content">
            <slot name="menu">
              <div
                v-for="item in items"
                :key="item.id"
                :data-test-id="item.testId ?? item.id"
                class="item"
                :class="{ disabled: item.disabled }"
                @click="onItemClick(item, $event)"
              >
                {{ item.label }}
              </div>
            </slot>
          </span>
        </span>
      </span>
    </span>
  </span>
</template>
