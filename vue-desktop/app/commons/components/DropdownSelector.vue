<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue'

export interface DropdownItem {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    items: DropdownItem[]
    modelValue: string
    alignRight?: boolean
    disabled?: boolean
    /** When false, the whole selector toggles the menu (legacy `control: false`). */
    controlOnly?: boolean
    /** Maximum height of the dropdown content (CSS value, e.g. "200px"). Caps the auto-calculated height. */
    maxHeight?: string
  }>(),
  {
    alignRight: false,
    disabled: false,
    controlOnly: false,
    maxHeight: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const isExpanded = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const dropdownContentRef = ref<HTMLElement | null>(null)
const contentMaxHeight = ref<string>('')

const selectedItem = computed(() => props.items.find((item) => item.value === props.modelValue))

let documentClickListener: ((event: MouseEvent) => void) | null = null

function detachDocumentClickListener(): void {
  if (documentClickListener) {
    document.removeEventListener('click', documentClickListener)
    documentClickListener = null
  }
}

function setExpanded(value: boolean): void {
  if (props.disabled) {
    return
  }

  isExpanded.value = value

  if (!value) {
    if (dropdownContentRef.value) {
      dropdownContentRef.value.scrollTop = 0
    }
    contentMaxHeight.value = ''
    detachDocumentClickListener()
    return
  }

  window.setTimeout(() => {
    documentClickListener = (event: MouseEvent) => {
      const root = rootRef.value

      if (root && !root.contains(event.target as Node)) {
        setExpanded(false)
      }
    }

    document.addEventListener('click', documentClickListener)
  }, 0)

  void nextTick(() => {
    const contentEl = dropdownContentRef.value
    if (!contentEl) {
      return
    }

    const rect = contentEl.getBoundingClientRect()
    const contentBottom = rect.top + contentEl.scrollHeight
    let height = 0

    if (contentBottom > window.innerHeight) {
      height = window.innerHeight - rect.top - 10
    }

    if (props.maxHeight) {
      const propHeight = parseInt(props.maxHeight, 10)
      if (height > 0) {
        height = Math.min(height, propHeight)
      } else if (contentEl.scrollHeight > propHeight) {
        height = propHeight
      }
    }

    if (height > 0) {
      contentMaxHeight.value = `${height}px`
    }

    const selectedEl = contentEl.querySelector('.item.selected') as HTMLElement | null
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest' })
    }
  })
}

function toggleExpanded(): void {
  setExpanded(!isExpanded.value)
}

function onRootClick(event: MouseEvent): void {
  if (props.disabled || props.controlOnly) {
    return
  }

  event.stopPropagation()
  toggleExpanded()
}

function onControlClick(event: MouseEvent): void {
  if (props.disabled || !props.controlOnly) {
    return
  }

  event.stopPropagation()
  toggleExpanded()
}

function selectItem(value: string): void {
  emit('update:modelValue', value)
  setExpanded(false)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    setExpanded(false)
  }
}

onUnmounted(() => {
  detachDocumentClickListener()
})
</script>

<template>
  <span
    ref="rootRef"
    class="custom_selector"
    :class="{ expand: isExpanded, right: alignRight, disabled }"
    @click="onRootClick"
    @keydown="onKeydown"
  >
    <span class="name" :class="modelValue">
      <slot name="selected" :item="selectedItem" :value="modelValue">
        <span class="icon"></span>
        <span class="text">{{ modelValue }}</span>
      </slot>
    </span>
    <span class="control" @click="onControlClick">
      <span class="icon"></span>
    </span>
    <span class="dropdown">
      <span class="dropdown_helper">
        <span class="dropdown_arrow"><span></span></span>
        <span
          ref="dropdownContentRef"
          class="dropdown_content"
          :style="contentMaxHeight ? { maxHeight: contentMaxHeight } : undefined"
        >
          <span
            v-for="item in items"
            :key="item.value"
            class="item"
            :class="[item.value, { selected: modelValue === item.value }]"
            role="option"
            :aria-selected="modelValue === item.value"
            tabindex="0"
            @click.stop="selectItem(item.value)"
            @keydown.enter.prevent="selectItem(item.value)"
            @keydown.space.prevent="selectItem(item.value)"
          >
            <slot name="item" :item="item">
              <span class="icon"></span>
              <span class="text">{{ item.label }}</span>
            </slot>
          </span>
        </span>
      </span>
    </span>
  </span>
</template>
