<script setup lang="ts">
import ContactCardsHost from '@/commons/components/ContactCardsHost.vue'
import ModalHost from '@/commons/components/modals/ModalHost.vue'
import ReturnToOriginalVersionBanner from '@/commons/components/ReturnToOriginalVersionBanner.vue'
import { provideContactCards } from '@/commons/composables/useContactCards'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { setGlobalContactCards } from '@/features/contacts/utils/contactCardsPublicBridge'
import { isContactsWebclientApiRegistered } from '@/features/contacts/utils/contactsPublicApi'
import MailUnseenCountHost from '@/features/mail/components/MailUnseenCountHost.vue'
import RocketChatRuntimeHost from '@/features/rocketchat/components/RocketChatRuntimeHost.vue'
import { isRocketChatFeatureAvailable } from '@/features/rocketchat/utils/isRocketChatFeatureAvailable'

const showGlobalContactCards =
  isContactsWebclientApiRegistered() && isAppModuleConfigured('contacts')

const showRocketChatRuntime = isRocketChatFeatureAvailable()
const showMailUnseenCount = isAppModuleConfigured('mail')

if (showGlobalContactCards) {
  setGlobalContactCards(
    provideContactCards({
      composeMessageToAddresses: (fullEmail) => {
        void window.MailWebclientComposeApi?.composeMessageToAddresses(fullEmail)
      },
    }),
  )
}
</script>

<template>
  <div class="app-shell">
    <ReturnToOriginalVersionBanner />
    <div class="app-shell__body">
      <RouterView />
      <ModalHost />
      <MailUnseenCountHost v-if="showMailUnseenCount" />
      <RocketChatRuntimeHost v-if="showRocketChatRuntime" />
      <ContactCardsHost v-if="showGlobalContactCards" />
    </div>
  </div>
</template>
