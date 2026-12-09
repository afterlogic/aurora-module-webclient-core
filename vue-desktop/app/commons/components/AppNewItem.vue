<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { useAppNewItemStore } from '@/commons/store/appNewItem.store'

const newItemStore = useAppNewItemStore()

const isMenuOpen = ref(false)
const rootRef = ref<HTMLElement | null>(null)

const menuColumns = computed(() => newItemStore.columns)

let documentClickListener: ((event: MouseEvent) => void) | null = null

function detachDocumentClickListener(): void {
  if (documentClickListener) {
    document.removeEventListener('click', documentClickListener)
    documentClickListener = null
  }
}

function setMenuOpen(value: boolean): void {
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
  event.stopPropagation()
  setMenuOpen(!isMenuOpen.value)
}

function onItemClick(handler: () => void, event: MouseEvent): void {
  event.stopPropagation()
  setMenuOpen(false)
  handler()
}

onUnmounted(() => {
  detachDocumentClickListener()
})
</script>

<template>
  <span
    v-if="newItemStore.hasNewItems"
    ref="rootRef"
    class="item add_new_item"
    :class="{ expand: isMenuOpen }"
    @click="toggleMenu"
  >
    <span class="helper">{{ t('FILESWEBCLIENT/ACTION_NEW_ITEMS') }}</span>
    <span class="link">
      <span class="icon"></span>
      <span class="text">{{ t('FILESWEBCLIENT/ACTION_NEW_ITEMS') }}</span>
    </span>
    <span class="dropdown">
      <span class="dropdown_helper">
        <span class="dropdown_arrow"><span></span></span>
        <span class="dropdown_content new_items_menu">
          <template v-for="column in menuColumns" :key="column">
            <span
              v-for="menuItem in newItemStore.itemsByColumn(column)"
              :key="menuItem.id"
              class="item"
              :class="menuItem.className"
              @click="onItemClick(menuItem.handler, $event)"
            >
              <span class="item_icon"></span>
              <span class="item_text">{{ menuItem.title }}</span>
            </span>
          </template>
        </span>
      </span>
    </span>
  </span>
</template>
