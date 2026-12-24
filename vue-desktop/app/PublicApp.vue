<script setup lang="ts">
import ModalHost from '@/commons/components/modals/ModalHost.vue'
import ReportPanel from '@/commons/components/ReportPanel.vue'
import { desktopModules } from '@/commons/desktopModules'
import { getAppEntry } from '@/commons/utils/appEntry'

const { kind } = getAppEntry()
const view = desktopModules
  .map(({ publicViews }) => publicViews?.[kind])
  .find((component) => component !== undefined)
</script>

<template>
  <div class="app-shell">
    <div class="app-shell__body">
      <component :is="view" v-if="view" />
      <ReportPanel />
      <ModalHost />
    </div>
  </div>
</template>
