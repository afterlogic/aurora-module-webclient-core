<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import ContactCardPopup from '@/commons/components/ContactCardPopup.vue'
import { useContactCardsRequired } from '@/commons/composables/useContactCards'
import type { ContactCardInfo } from '@/commons/types/contact'

const contactCards = useContactCardsRequired()

const popupStyle = ref<Record<string, string>>({})
const POPUP_WIDTH = 396

const knownContacts = computed(() =>
  Object.values(contactCards.contactsByEmail.value).filter(
    (contact): contact is ContactCardInfo => contact != null,
  ),
)

const activeContact = computed(() => {
  const email = contactCards.activeCardEmail.value

  if (email === '') {
    return null
  }

  return contactCards.contactsByEmail.value[email] ?? null
})

const isExpanded = computed(
  () => contactCards.activeCardEmail.value !== '' && activeContact.value != null,
)

function updatePopupPosition(): void {
  const anchor = contactCards.activeCardAnchor.value

  if (!anchor) {
    popupStyle.value = {}
    return
  }

  const rect = anchor.getBoundingClientRect()

  if (rect.left + rect.top === 0) {
    return
  }

  let left = rect.left + 10
  const top = rect.top + rect.height + 6
  const fitToScreenOffset = window.innerWidth - (left + POPUP_WIDTH)

  if (fitToScreenOffset < 0) {
    left += fitToScreenOffset
  }

  popupStyle.value = {
    position: 'fixed',
    top: `${top}px`,
    left: `${left}px`,
    zIndex: '3002',
  }
}

function onPopupMouseEnter(): void {
  contactCards.keepCardOpen()
}

function onPopupMouseLeave(): void {
  contactCards.hideCard()
}

let positionListenersBound = false

function bindPositionListeners(): void {
  if (positionListenersBound) {
    return
  }

  positionListenersBound = true
  window.addEventListener('scroll', updatePopupPosition, true)
  window.addEventListener('resize', updatePopupPosition)
}

function unbindPositionListeners(): void {
  if (!positionListenersBound) {
    return
  }

  positionListenersBound = false
  window.removeEventListener('scroll', updatePopupPosition, true)
  window.removeEventListener('resize', updatePopupPosition)
}

watch(
  () => [contactCards.activeCardEmail.value, contactCards.activeCardAnchor.value] as const,
  ([email]) => {
    if (email === '') {
      unbindPositionListeners()
      popupStyle.value = {}
      return
    }

    bindPositionListeners()
    requestAnimationFrame(() => {
      updatePopupPosition()
    })
  },
  { flush: 'post', immediate: true },
)

onBeforeUnmount(() => {
  unbindPositionListeners()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-for="contact in knownContacts"
      :key="contact.email"
      class="item_viewer"
      :class="{ expand: isExpanded && contact.email === contactCards.activeCardEmail.value }"
      :data-email="contact.email"
      :style="
        contact.email === contactCards.activeCardEmail.value && isExpanded
          ? popupStyle
          : { position: 'fixed', top: '-10000px', left: '-10000px' }
      "
      @mouseenter="onPopupMouseEnter"
      @mouseleave="onPopupMouseLeave"
    >
      <span class="dropdown control contact_card">
        <span class="dropdown_helper">
          <span class="dropdown_arrow"><span></span></span>
          <span class="dropdown_content dropdown_content_mail">
            <ContactCardPopup :contact="contact" />
          </span>
        </span>
      </span>
    </div>
  </Teleport>
</template>

<script lang="ts">
export default {
  name: 'ContactCardsHost',
}
</script>
