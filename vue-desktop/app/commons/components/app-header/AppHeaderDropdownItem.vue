<script setup lang="ts">
import { computed, onUnmounted, ref, toRef } from 'vue'
import { useRouter } from 'vue-router'

import { useAppHeaderItemActive } from '@/commons/composables/useAppHeaderItemActive'
import type { AppHeaderDropdownOption, AppHeaderItemState } from '@/commons/store/appHeader.store'
import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { resolveAppHeaderLinkText } from '@/commons/utils/resolveAppHeaderLinkText'

import AppHeaderUnseenBadge from './AppHeaderUnseenBadge.vue'

const props = defineProps<{
  item: AppHeaderItemState
}>()

const headerStore = useAppHeaderStore()
const router = useRouter()
const itemRef = toRef(props, 'item')
const { isCurrent, linkHref } = useAppHeaderItemActive(itemRef)

const isExpanded = ref(false)
const rootRef = ref<HTMLElement | null>(null)

const hasControl = computed(() => props.item.type === 'dropdown')
const hasMultipleOptions = computed(() => props.item.dropdownOptions.length > 0)
const linkText = computed(() => resolveAppHeaderLinkText(props.item))

// Read from the store so badge stays reactive when unseenCount is patched in place.
const unseenCount = computed(
  () => headerStore.items[props.item.moduleId]?.unseenCount ?? props.item.unseenCount,
)

const recivedAnim = computed(
  () => headerStore.items[props.item.moduleId]?.recivedAnim ?? props.item.recivedAnim,
)

let documentClickListener: ((event: MouseEvent) => void) | null = null

function detachDocumentClickListener(): void {
  if (documentClickListener) {
    document.removeEventListener('click', documentClickListener)
    documentClickListener = null
  }
}

function setExpanded(value: boolean): void {
  isExpanded.value = value

  if (!value) {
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
}

function toggleExpanded(event: MouseEvent): void {
  if (!hasControl.value || isCurrent.value) {
    return
  }

  event.stopPropagation()
  setExpanded(!isExpanded.value)
}

function navigateToModule(): void {
  const hash = props.item.hash

  if (hash === '') {
    return
  }

  const path = `/${hash.replace(/^#\/?/, '')}`
  void router.push(path)
}

function onRootClick(event: MouseEvent): void {
  if (hasControl.value && !isCurrent.value) {
    event.stopPropagation()
    navigateToModule()
    return
  }

  event.stopPropagation()
  setExpanded(!isExpanded.value)
}

function selectOption(option: AppHeaderDropdownOption, event: MouseEvent): void {
  event.stopPropagation()
  props.item.onDropdownOptionSelect?.(option.id)
  headerStore.updateItem(props.item.moduleId, { selectedDropdownId: option.id })
  setExpanded(false)
}

onUnmounted(() => {
  detachDocumentClickListener()
})
</script>

<template>
  <span
    ref="rootRef"
    class="item"
    :class="[
      item.className,
      {
        current: isCurrent,
        disabled: !hasMultipleOptions,
        has_control: hasControl,
        expand: isExpanded,
        recivedAnim: recivedAnim,
      },
    ]"
    :data-test-id="'nav-' + item.className"
    @click="onRootClick"
  >
    <span class="helper" :class="{ has_control: hasControl }">{{ linkText }}</span>
    <a class="link" :href="linkHref" @click.prevent>
      <span class="icon"></span>
      <span class="text">{{ linkText }}</span>
      <AppHeaderUnseenBadge
        :count="unseenCount"
        :is-current="isCurrent"
      />
    </a><template v-if="hasControl">{{ ' ' }}</template><span
      v-if="hasControl"
      class="control"
      @click="toggleExpanded"
    ></span>
    <span v-if="hasControl" class="dropdown">
      <span class="dropdown_helper">
        <span class="dropdown_arrow"><span></span></span>
        <span class="dropdown_content">
          <span
            v-for="option in item.dropdownOptions"
            v-show="option.id !== item.selectedDropdownId"
            :key="option.id"
            class="item"
            @click="selectOption(option, $event)"
          >{{ option.label }}</span>
        </span>
      </span>
    </span>
  </span>
</template>
