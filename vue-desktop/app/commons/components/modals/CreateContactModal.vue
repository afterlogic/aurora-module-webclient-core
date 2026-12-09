<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { useAppHeaderItemActive } from '@/commons/composables/useAppHeaderItemActive'
import { useModalInstance } from '@/commons/composables/useModalInstance'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import {
  type CreateContactFormValues,
  useCreateContactMutation,
} from '@/commons/queries/createContact.mutation'
import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { ModalDismissedError } from '@/commons/store/modal.types'
import {
  buildContactsCreateHash,
  saveNewContactParams,
} from '@/commons/utils/newContactParams'

const props = defineProps<{
  displayName: string
  email: string
}>()

const { resolve, reject, registerEnterHandler } = useModalInstance()
const createContactMutation = useCreateContactMutation()
const { showError, showReport } = useReportPanel()
const headerStore = useAppHeaderStore()
const contactsHeaderItem = computed(() => headerStore.items.contacts)
const { isCurrent: isContactsTabCurrent } = useAppHeaderItemActive(contactsHeaderItem)

const displayNameInputRef = ref<HTMLInputElement | null>(null)
const displayName = ref(props.displayName)
const email = ref(props.email)
const phone = ref('')
const address = ref('')
const skype = ref('')
const facebook = ref('')

const isSaving = computed(() => createContactMutation.isPending.value)

const formValues = computed(
  (): CreateContactFormValues => ({
    displayName: displayName.value,
    email: email.value,
    phone: phone.value,
    address: address.value,
    skype: skype.value,
    facebook: facebook.value,
  }),
)

watch(
  () => [props.displayName, props.email] as const,
  ([nextDisplayName, nextEmail]) => {
    if (displayName.value !== nextDisplayName || email.value !== nextEmail) {
      displayName.value = nextDisplayName
      email.value = nextEmail
      phone.value = ''
      address.value = ''
      skype.value = ''
      facebook.value = ''
    }
  },
)

function canBeSaved(): boolean {
  return displayName.value.trim() !== '' || email.value.trim() !== ''
}

async function save(): Promise<void> {
  if (!canBeSaved()) {
    showError(t('CONTACTSWEBCLIENT/ERROR_EMAIL_OR_NAME_BLANK'))
    return
  }

  if (isSaving.value) {
    return
  }

  try {
    await createContactMutation.mutateAsync(formValues.value)
    showReport(t('CONTACTSWEBCLIENT/REPORT_CONTACT_SUCCESSFULLY_ADDED'))
    // Legacy CreateContactPopup: flash Contacts tab only when it is not current.
    if (!isContactsTabCurrent.value) {
      headerStore.triggerReceivedAnim('contacts')
    }
    resolve()
  } catch {
    // API errors are handled inside the mutation.
  }
}

function cancel(): void {
  if (isSaving.value) {
    return
  }

  reject(new ModalDismissedError())
}

function goToContacts(): void {
  if (isSaving.value) {
    return
  }

  saveNewContactParams(formValues.value)
  reject(new ModalDismissedError())
  window.location.hash = buildContactsCreateHash()
}

onMounted(() => {
  registerEnterHandler(save)
  displayNameInputRef.value?.focus()
})
</script>

<template>
  <span class="popup_heading">{{ t('CONTACTSWEBCLIENT/HEADING_NEW_CONTACT') }}</span>

  <div class="fields">
    <div class="row">
      <span class="label">
        <span>{{ t('CONTACTSWEBCLIENT/LABEL_DISPLAY_NAME') }}</span>:
      </span>
      <input
        ref="displayNameInputRef"
        v-model="displayName"
        class="value input"
        type="text"
        @keyup.enter="save"
      />
    </div>

    <div class="row">
      <span class="label">
        <span>{{ t('COREWEBCLIENT/LABEL_EMAIL') }}</span>:
      </span>
      <input
        v-model="email"
        class="value input"
        type="text"
        @keyup.enter="save"
      />
    </div>

    <div class="row">
      <span class="label">
        <span>{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
      </span>
      <input
        v-model="phone"
        class="value input"
        type="text"
        @keyup.enter="save"
      />
    </div>

    <div class="row">
      <span class="label">
        <span>{{ t('CONTACTSWEBCLIENT/LABEL_ADDRESS') }}</span>:
      </span>
      <input
        v-model="address"
        class="value input"
        type="text"
        @keyup.enter="save"
      />
    </div>

    <div class="row">
      <span class="label">
        <span>{{ t('CONTACTSWEBCLIENT/LABEL_SKYPE') }}</span>:
      </span>
      <input
        v-model="skype"
        class="value input"
        type="text"
        @keyup.enter="save"
      />
    </div>

    <div class="row">
      <span class="label">
        <span>{{ t('CONTACTSWEBCLIENT/LABEL_FACEBOOK') }}</span>:
      </span>
      <input
        v-model="facebook"
        class="value input"
        type="text"
        @keyup.enter="save"
      />
    </div>

    <div class="clear"></div>
  </div>

  <span
    class="link"
    @click="goToContacts"
  >
    {{ t('CONTACTSWEBCLIENT/ACTION_SHOW_ADDITIONAL_FIELDS') }}
  </span>

  <div class="buttons">
    <span
      v-if="!isSaving"
      class="button"
      @click="save"
    >
      {{ t('COREWEBCLIENT/ACTION_SAVE') }}
    </span>
    <span
      v-else
      class="button"
    >
      {{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}
    </span>
    <span
      v-if="!isSaving"
      class="button secondary_button"
      @click="cancel"
    >
      {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
    </span>
  </div>
</template>

<script lang="ts">
export default {
  name: 'CreateContactModal',
}
</script>
