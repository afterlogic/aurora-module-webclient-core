<script setup lang="ts">
import ModalHost from '@/commons/components/modals/ModalHost.vue'
</script>

<template>
  <div class="app-shell">
    <div class="app-shell__body">
      <RouterView />
      <ModalHost />
    </div>
  </div>
</template>
