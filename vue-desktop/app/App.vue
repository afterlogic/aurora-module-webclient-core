<script setup lang="ts">
import ModalHost from '@/commons/components/modals/ModalHost.vue'
import { desktopModules } from '@/commons/desktopModules'

const appComponents = desktopModules.flatMap(({ appComponent }) => appComponent ?? [])
</script>

<template>
  <div class="app-shell">
    <div class="app-shell__body">
      <RouterView />
      <ModalHost />
      <component :is="component" v-for="(component, index) in appComponents" :key="index" />
    </div>
  </div>
</template>
