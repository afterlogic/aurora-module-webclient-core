<script setup lang="ts">
import { computed, provide } from 'vue'

import ModalShell from '@/commons/components/modals/ModalShell.vue'
import { modalIdKey } from '@/commons/composables/useModalInstance'
import { useModalStore } from '@/commons/store/modal.store'
import { ModalDismissedError, type ModalEntry } from '@/commons/store/modal.types'

const props = defineProps<{
  entry: ModalEntry
}>()

const store = useModalStore()

provide(modalIdKey, props.entry.id)

const focusTrapActive = computed(
  () =>
    props.entry.options.focusTrap !== false &&
    props.entry.visible &&
    store.isTopModal(props.entry.id),
)

function onCloseClick(): void {
  if (props.entry.options.escapeAction === 'resolve') {
    store.resolveModal(props.entry.id)
    return
  }

  store.rejectModal(props.entry.id, new ModalDismissedError())
}
</script>

<template>
  <ModalShell
    v-if="!entry.options.bare"
    :visible="entry.visible"
    :root-class="entry.options.rootClass"
    :root-test-id="entry.options.rootTestId"
    :panel-class="entry.options.panelClass"
    :close-on-backdrop-click="entry.options.closeOnBackdropClick"
    :show-close="entry.options.showClose !== false"
    :focus-trap-active="focusTrapActive"
    :draggable="entry.options.draggable"
    @backdrop-click="store.handleBackdropClick(entry.id)"
    @close-click="onCloseClick"
  >
    <component :is="entry.component" v-bind="entry.props" />
  </ModalShell>
  <component
    v-else
    :is="entry.component"
    v-bind="entry.props"
  />
</template>
