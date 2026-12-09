<script setup lang="ts">
import ModalHost from '@/commons/components/modals/ModalHost.vue'
import ReturnToOriginalVersionBanner from '@/commons/components/ReturnToOriginalVersionBanner.vue'
</script>

<template>
  <div class="app-shell">
    <ReturnToOriginalVersionBanner />
    <div class="app-shell__body">
      <RouterView />
      <ModalHost />
    </div>
  </div>
</template>
