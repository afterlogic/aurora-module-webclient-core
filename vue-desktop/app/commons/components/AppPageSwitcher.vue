<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'

import { isTextFieldFocused } from '@/commons/utils/isTextFieldFocused'
import { isMobileView } from '@/commons/utils/settings'

/** Legacy Enums.Key.Left / Right */
const KEY_LEFT = 37
const KEY_RIGHT = 39

const props = withDefaults(
  defineProps<{
    currentPage: number
    totalCount: number
    perPage: number
  }>(),
  {
    currentPage: 1,
    totalCount: 0,
    perPage: 20,
  },
)

const emit = defineEmits<{
  'page-change': [page: number]
}>()

const normalizedCurrentPage = computed(() => {
  const page = Number(props.currentPage)

  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1
})

const pagesCount = computed(() => {
  if (props.perPage <= 0) {
    return 1
  }

  const count = Math.ceil(Number(props.totalCount) / props.perPage)

  return Number.isFinite(count) && count > 0 ? count : 1
})

/**
 * Visible page-number window — mirrors legacy CPageSwitcherView
 * (`firstPage` / `lastPage` computeds in CoreWebclient).
 */
const pageWindow = computed(() => {
  const total = pagesCount.value
  const current = Math.min(normalizedCurrentPage.value, total)
  let start = current
  let end = current
  let limit = 4
  let allLimit = 20

  if (total > 1) {
    while (true) {
      allLimit -= 1

      if (start > 1) {
        start -= 1
        limit -= 1
      }

      if (limit === 0) {
        break
      }

      if (end < total) {
        end += 1
        limit -= 1
      }

      if (limit === 0) {
        break
      }

      if (allLimit === 0) {
        break
      }
    }
  }

  return { start, end }
})

const pages = computed(() => {
  const { start, end } = pageWindow.value
  const current = normalizedCurrentPage.value

  if (start >= end) {
    return []
  }

  const result = []

  for (let page = start; page <= end; page += 1) {
    result.push({
      number: page,
      current: page === current,
    })
  }

  return result
})

/**
 * Legacy: visibleFirst = firstPage() > 1
 * Hides first/prev when the window already includes page 1
 * (always true on the first page — current is at the edge).
 */
const visibleFirst = computed(() => pageWindow.value.start > 1)

/**
 * Legacy: visibleLast = lastPage() < pagesCount()
 * Hides next/last when the window already includes the last page
 * (always true on the last page — current is at the edge).
 */
const visibleLast = computed(() => pageWindow.value.end < pagesCount.value)

const hasPages = computed(() => pages.value.length > 0)

/**
 * Clamp and emit — mirrors legacy clickPage / click*Page
 * (always clamp into [1, pagesCount], no-op if unchanged).
 */
function goToPage(page: number): void {
  let next = Math.floor(Number(page))

  if (!Number.isFinite(next)) {
    return
  }

  if (next < 1) {
    next = 1
  }

  if (next > pagesCount.value) {
    next = pagesCount.value
  }

  if (next !== normalizedCurrentPage.value) {
    emit('page-change', next)
  }
}

/** Legacy CPageSwitcherView.clickFirstPage */
function clickFirstPage(): void {
  goToPage(1)
}

/** Legacy CPageSwitcherView.clickPreviousPage */
function clickPreviousPage(): void {
  goToPage(normalizedCurrentPage.value - 1)
}

/** Legacy CPageSwitcherView.clickNextPage */
function clickNextPage(): void {
  goToPage(normalizedCurrentPage.value + 1)
}

/** Legacy CPageSwitcherView.clickLastPage */
function clickLastPage(): void {
  goToPage(pagesCount.value)
}

/**
 * Legacy CPageSwitcherView.hotKeysBind:
 * Ctrl+Left / Ctrl+Right → previous / next page when shown and not typing.
 */
function onDocumentKeydown(event: KeyboardEvent): void {
  if (!hasPages.value || isTextFieldFocused()) {
    return
  }

  if (!event.ctrlKey) {
    return
  }

  if (event.keyCode === KEY_LEFT) {
    clickPreviousPage()
  } else if (event.keyCode === KEY_RIGHT) {
    clickNextPage()
  }
}

onMounted(() => {
  if (!isMobileView()) {
    document.addEventListener('keydown', onDocumentKeydown)
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>

<template>
  <!--
    Knockout PageSwitcherView uses `visible:` → element.style.display = none|''.
    Bind display explicitly so theme CSS `display: inline-block` cannot keep
    first/last/prev/next visible at the edges.
  -->
  <span class="pagination" :style="hasPages ? undefined : { display: 'none' }">
    <span
      class="item first"
      :style="visibleFirst ? undefined : { display: 'none' }"
      v-tooltip="'COREWEBCLIENT/ACTION_SHOW_FIRST_PAGE'"
      @click="clickFirstPage"
    ></span>
    <span
      class="item prev"
      :style="visibleFirst ? undefined : { display: 'none' }"
      v-tooltip="'COREWEBCLIENT/ACTION_SHOW_PREV_PAGE'"
      @click="clickPreviousPage"
    ></span>
    <span class="pages">
      <span
        v-for="page in pages"
        :key="page.number"
        class="item"
        :class="{ current: page.current }"
        @click="goToPage(page.number)"
      >
        {{ page.number }}
      </span>
    </span>
    <span
      class="item next"
      :style="visibleLast ? undefined : { display: 'none' }"
      v-tooltip="'COREWEBCLIENT/ACTION_SHOW_NEXT_PAGE'"
      @click="clickNextPage"
    ></span>
    <span
      class="item last"
      :style="visibleLast ? undefined : { display: 'none' }"
      v-tooltip="'COREWEBCLIENT/ACTION_SHOW_LAST_PAGE'"
      @click="clickLastPage"
    ></span>
  </span>
</template>
