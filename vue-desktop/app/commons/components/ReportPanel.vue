<script setup lang="ts">
import {
  closeError,
  hideReport,
  reportPanelState,
} from '@/commons/composables/useReportPanel'
</script>

<template>
  <div>
    <div class="report_panel loading" :class="{ hide: reportPanelState.loadingHidden }">
      <span class="content">
        <span class="icon"></span>
        <span class="text">{{ reportPanelState.loadingMessage }}</span>
      </span>
    </div>
    <div class="report_panel report" :class="{ hide: reportPanelState.reportHidden }">
      <span class="content">
        <span class="icon"></span>
        <span
          v-if="reportPanelState.reportHtml"
          class="text"
          v-html="reportPanelState.reportMessage"
        ></span>
        <span v-else class="text">{{ reportPanelState.reportMessage }}</span>
        <span
          class="close"
          :style="{ display: reportPanelState.closeReportButtonVisible ? '' : 'none' }"
          @click="hideReport"
        ></span>
      </span>
    </div>
    <div class="report_panel error has_close" :class="{ hide: reportPanelState.errorHidden }">
      <span class="content">
        <span class="icon"></span>
        <span
          v-if="reportPanelState.errorHtml"
          class="text"
          v-html="reportPanelState.errorMessage"
        ></span>
        <span v-else class="text">{{ reportPanelState.errorMessage }}</span>
        <span class="close" @click="closeError"></span>
      </span>
    </div>
  </div>
</template>
