<script setup lang="ts">
import { computed } from 'vue'

import AppLayout from '@/commons/components/AppLayout.vue'

const props = withDefaults(
  defineProps<{
    titleKey?: string
  }>(),
  {
    titleKey: '',
  },
)

const screenClass = computed(() => ['PublicPlaceholderLayout'])
</script>

<template>
  <AppLayout :screen-class="screenClass">
    <div class="panel center_panel">
      <div class="panel_content">
        <div class="middle_bar">
          <div class="panel_center">
            <div v-if="titleKey !== ''" class="public-placeholder">
              <!-- Placeholder surface until the feature view is ported. -->
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
