<script setup lang="ts">
import { computed } from 'vue'

import { useContactCards } from '@/commons/composables/useContactCards'

const props = withDefaults(
  defineProps<{
    email: string
    displayName: string
    displayText: string
    wrapperClass?: string
    addressClass?: string
    enableContactCards?: boolean
  }>(),
  {
    wrapperClass: '',
    addressClass: 'address',
    enableContactCards: true,
  },
)

const contactCards = useContactCards()

const contactState = computed(() => {
  if (!contactCards || !props.enableContactCards || !contactCards.enabled.value) {
    return undefined
  }

  return contactCards.getContact(props.email)
})

const isFoundContact = computed(() => contactState.value != null)

const showAddContact = computed(() => contactState.value === null)

const isCardOpen = computed(
  () => contactCards?.activeCardEmail.value === props.email && isFoundContact.value,
)

const capsuleClass = computed(() => {
  const classes = ['contact', 'address_capsule']

  if (props.wrapperClass) {
    classes.push(props.wrapperClass)
  }

  if (isFoundContact.value) {
    classes.push('found_contact')
  }

  return classes
})

const addressClasses = computed(() => {
  const classes = props.addressClass.split(' ').filter(Boolean)

  if (isFoundContact.value) {
    classes.push('found')
  }

  return classes
})

function onAddressMouseEnter(event: MouseEvent): void {
  if (!contactCards || !isFoundContact.value) {
    return
  }

  contactCards.showCard(props.email, event.currentTarget as HTMLElement)
}

function onAddressMouseLeave(): void {
  contactCards?.hideCard()
}

function onAddContactClick(): void {
  if (!contactCards) {
    return
  }

  void contactCards.openCreateContact(props.displayName, props.email)
}
</script>

<template>
  <span :class="{ expand: isCardOpen }">
    <span :class="capsuleClass">
      <span
        :class="addressClasses"
        :data-email="email"
        :data-name="displayName"
        @mouseenter="onAddressMouseEnter"
        @mouseleave="onAddressMouseLeave"
      >
        {{ displayText }}
      </span>
      <span
        v-if="showAddContact"
        v-tooltip="'CONTACTSWEBCLIENT/ACTION_ADD_TO_CONTACTS'"
        class="add_contact"
        @click.stop="onAddContactClick"
      ></span>
    </span>
  </span>
</template>

<script lang="ts">
export default {
  name: 'AddressCapsule',
}
</script>
