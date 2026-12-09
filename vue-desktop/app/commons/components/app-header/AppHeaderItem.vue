<script setup lang="ts">
import type { AppHeaderItemState } from '@/commons/store/appHeader.store'

import AppHeaderDropdownItem from './AppHeaderDropdownItem.vue'
import AppHeaderLinkItem from './AppHeaderLinkItem.vue'

defineProps<{
  item: AppHeaderItemState
}>()
</script>

<template>
  <AppHeaderDropdownItem v-if="item.type === 'dropdown'" :item="item" />
  <AppHeaderLinkItem v-else :item="item" />
</template>
