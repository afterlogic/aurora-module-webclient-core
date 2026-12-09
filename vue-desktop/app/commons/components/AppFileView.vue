<script setup lang="ts">
import { computed, toRef } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { useFileDragOutDownload } from '@/commons/composables/useFileDragOutDownload'
import { useFileViewItemActions } from '@/commons/composables/useFileViewItemActions'
import { getFileDownloadTooltip } from '@/commons/utils/fileActionTooltip'
import { isPublicMode } from '@/commons/utils/publicMode'
import type { FileViewItem } from '@/commons/types/fileViewItem'

const props = defineProps<{
  file: FileViewItem
}>()

const emit = defineEmits<{
  cancel: []
}>()

const fileRef = toRef(props, 'file')

const {
  firstAction,
  secondAction,
  iconAction,
  itemClasses,
  showButtons,
  getActionLabel,
  executeAction,
} = useFileViewItemActions(fileRef)

const downloadTooltip = computed(() =>
  getFileDownloadTooltip(fileRef.value.displayName, fileRef.value.friendlySize),
)

const imageTooltip = computed(() =>
  iconAction.value === 'download' ? downloadTooltip.value : '',
)

const downloadButtonTooltip = computed(() =>
  secondAction.value === 'download' ? downloadTooltip.value : '',
)

const { allowDragOut, onDragStart } = useFileDragOutDownload({
  fileName: () => fileRef.value.displayName,
  mimeType: () => fileRef.value.mimeType,
  downloadUrl: () => fileRef.value.actions.download,
  enabled: () => !isPublicMode(),
})

function onCancelClick(): void {
  emit('cancel')
}

function onImageClick(): void {
  executeAction(iconAction.value)
}

function onFirstActionClick(event: MouseEvent): void {
  event.stopPropagation()
  executeAction(firstAction.value)
}

function onSecondActionClick(event: MouseEvent): void {
  event.stopPropagation()
  executeAction(secondAction.value)
}
</script>

<template>
  <div
    class="item file attachment"
    :class="itemClasses"
    :draggable="allowDragOut"
    @dragstart="onDragStart"
  >
    <span class="item_content">
      <span
        v-if="file.visibleCancelButton"
        class="cancel"
        :title="t('COREWEBCLIENT/ACTION_REMOVE')"
        @click="onCancelClick"
      ></span>

      <span
        v-tooltip="() => imageTooltip"
        class="image"
        :class="{ has_action: iconAction !== '' }"
        @click="onImageClick"
      >
        <img
          v-if="file.thumbnailUrl"
          :src="file.thumbnailUrl"
          alt=""
        />
        <span
          v-else
          class="icon"
          :class="file.extension"
        ></span>
      </span>

      <div class="footer">
        <span
          v-if="file.visibleProgress"
          class="progress"
        >
          <span :style="{ width: `${file.progressPercent}%` }"></span>
          <span class="progress-percent">{{ file.progressPercent }}%</span>
        </span>

        <span
          v-if="file.statusText"
          class="status_text"
          :class="{ error: file.uploadError }"
          :title="file.uploadError ? file.statusText : ''"
        >
          {{ file.statusText }}
        </span>

        <span
          class="title"
          :class="{ entire_line: file.friendlySize === '' }"
          :title="file.displayName"
        >
          <span class="name">{{ file.displayName }}</span>
        </span>
      </div>
    </span>

    <span
      v-if="firstAction !== ''"
      class="main_action"
    >
      <a
        class="button view"
        href="javascript: void(0)"
        data-test-id="files-item-view"
        @click.prevent="onFirstActionClick"
      >
        {{ getActionLabel(firstAction) }}
      </a>
    </span>

    <div
      v-if="showButtons"
      class="buttons"
    >
      <a
        v-if="secondAction !== ''"
        v-tooltip="() => downloadButtonTooltip"
        class="button download"
        href="javascript: void(0)"
        @click.prevent="onSecondActionClick"
      >
        {{ getActionLabel(secondAction) }}
      </a>

      <span class="size">{{ file.friendlySize }}</span>
    </div>

    <div
      v-if="file.subFilesExpanded"
      class="children"
    >
      <AppFileView
        v-for="subFile in file.subFiles"
        :key="subFile.hash || subFile.id"
        :file="subFile"
      />
    </div>
  </div>
</template>

<script lang="ts">
export default {
  name: 'AppFileView',
}
</script>
