<script setup lang="ts">
import { API_PATH, isIntegratedDesktop } from '@/commons/config/api'
import { t } from '@/commons/i18n/i18n'
</script>

<template>
  <a
    class="return-to-original-version-banner"
    :href="isIntegratedDesktop ? API_PATH + '?/default/&desktop-client=legacy' : API_PATH"
  >
    {{ t('COREWEBCLIENT/LINK_RETURN_TO_ORIGINAL_VERSION') }}
  </a>
</template>
