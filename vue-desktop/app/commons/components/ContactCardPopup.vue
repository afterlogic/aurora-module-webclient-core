<script setup lang="ts">
import { computed } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { useContactCardsRequired } from '@/commons/composables/useContactCards'
import type { ContactCardInfo } from '@/commons/types/contact'
import {
  formatFullEmail,
  getContactEmailsString,
  isExternalLink,
} from '@/commons/utils/parseContact'

const props = defineProps<{
  contact: ContactCardInfo
}>()

const contactCards = useContactCardsRequired()

const fullEmail = computed(() =>
  formatFullEmail(props.contact.displayName, props.contact.email),
)

const hasEmails = computed(() => getContactEmailsString(props.contact) !== '')

const showButtons = computed(
  () =>
    contactCards.allowComposeMessageToAddresses.value ||
    (contactCards.allowSearchMessagesInCurrentFolder.value && hasEmails.value),
)

const showSendMail = computed(() => contactCards.allowComposeMessageToAddresses.value)

const showViewMails = computed(
  () => contactCards.allowSearchMessagesInCurrentFolder.value && hasEmails.value,
)

const personalIsEmpty = computed(() => {
  const contact = props.contact
  const personalEmail =
    contact.personalEmail !== '' && contact.personalEmail !== contact.email
      ? contact.personalEmail
      : ''

  return (
    personalEmail +
    contact.personalStreetAddress +
    contact.personalCity +
    contact.personalState +
    contact.personalZipCode +
    contact.personalCountry +
    contact.personalWeb +
    contact.personalFax +
    contact.personalPhone +
    contact.personalMobile
  ) === ''
})

const businessIsEmpty = computed(() => {
  const contact = props.contact

  return (
    (contact.businessEmail !== '' && contact.businessEmail !== contact.email
      ? contact.businessEmail
      : '') +
    contact.businessCompany +
    contact.businessDepartment +
    contact.businessJob +
    contact.businessOffice +
    contact.businessStreetAddress +
    contact.businessCity +
    contact.businessState +
    contact.businessZipCode +
    contact.businessCountry +
    contact.businessWeb +
    contact.businessFax +
    contact.businessPhone
  ) === ''
})

const otherIsEmpty = computed(() => {
  const contact = props.contact

  return (
    (contact.otherEmail !== '' && contact.otherEmail !== contact.email
      ? contact.otherEmail
      : '') +
    contact.otherBirthday +
    contact.otherNotes
  ) === ''
})

function sendMail(): void {
  if (!contactCards.composeMessageToAddresses) {
    return
  }

  contactCards.composeMessageToAddresses(fullEmail.value)
  contactCards.closeCard()
}

function searchMessagesByEmail(): void {
  if (!contactCards.searchMessagesByEmail) {
    return
  }

  contactCards.searchMessagesByEmail(`email:${getContactEmailsString(props.contact)}`)
  contactCards.closeCard()
}
</script>

<template>
  <div class="dropdown_container">
    <div class="scroll-inner">
      <div class="fields">
        <div class="fieldset">
          <div
            v-if="contact.displayName || contact.nickName"
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.displayName"
                class="stroke"
              >{{ contact.displayName }}</span>
              <span v-if="contact.nickName">
                (<span class="stroke">{{ contact.nickName }}</span>)
              </span>
            </span>
          </div>
          <div
            v-if="contact.email"
            class="row"
          >
            <a
              v-if="showSendMail"
              class="link"
              href="javascript:void(0)"
              @click.prevent="sendMail"
            >{{ contact.email }}</a>
            <span v-else>{{ contact.email }}</span>
          </div>
          <div
            v-if="contact.firstName || contact.lastName"
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.firstName"
                class="stroke"
              >{{ contact.firstName }}</span>
              <span
                v-if="contact.lastName"
                class="stroke"
              >{{ contact.lastName }}</span>
            </span>
          </div>
          <div
            v-if="contact.skype"
            class="row"
          >
            <span class="stroke">
              <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_SKYPE') }}</span>
            </span>
            <a :href="`skype:${contact.skype}`">
              <span class="stroke">{{ contact.skype }}</span>
            </a>
          </div>
          <div
            v-if="contact.facebook"
            class="row"
          >
            <span class="stroke">
              <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FACEBOOK') }}</span>
            </span>
            <a
              v-if="isExternalLink(contact.facebook)"
              class="stroke"
              :href="contact.facebook"
              target="_blank"
            >
              <span class="value">{{ contact.facebook }}</span>
            </a>
            <span
              v-else
              class="stroke"
            >{{ contact.facebook }}</span>
          </div>
        </div>

        <div
          v-if="!personalIsEmpty"
          class="fieldset"
        >
          <h2>{{ t('CONTACTSWEBCLIENT/HEADING_BASIC_INFO') }}</h2>

          <div
            v-if="contact.personalStreetAddress"
            class="row"
          >
            <span class="value">
              <span class="stroke">{{ contact.personalStreetAddress }}</span>
            </span>
          </div>
          <div
            v-if="
              contact.personalCity ||
                contact.personalState ||
                contact.personalCountry ||
                contact.personalZipCode
            "
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.personalCity"
                class="stroke"
              >{{ contact.personalCity }}</span>
              <span v-if="contact.personalState && contact.personalCity">, </span>
              <span
                v-if="contact.personalState"
                class="stroke"
              >{{ contact.personalState }}</span>
              <span v-if="contact.personalCountry && contact.personalState">, </span>
              <span
                v-if="contact.personalCountry"
                class="stroke"
              >{{ contact.personalCountry }}</span>
              <span v-if="contact.personalCountry && contact.personalZipCode">, </span>
              <span
                v-if="contact.personalZipCode"
                class="stroke"
              >{{ contact.personalZipCode }}</span>
            </span>
          </div>
          <div
            v-if="contact.personalEmail && contact.personalEmail !== contact.email"
            class="row"
          >
            <span class="value">
              <span>{{ contact.personalEmail }}</span>
            </span>
          </div>
          <div
            v-if="contact.personalWeb"
            class="row"
          >
            <a
              class="button"
              target="_blank"
              :href="`//${contact.personalWeb}`"
            >{{ contact.personalWeb }}</a>
          </div>
          <div
            v-if="contact.personalFax || contact.personalPhone"
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.personalPhone"
                class="stroke"
              >{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>
              <span
                v-if="contact.personalFax && contact.personalPhone"
                class="stroke"
              >/</span>
              <span
                v-if="contact.personalFax"
                class="stroke"
              >{{ t('CONTACTSWEBCLIENT/LABEL_FAX') }}</span>
              <span
                v-if="contact.personalPhone"
                class="stroke"
              >{{ contact.personalPhone }}</span>
              <span
                v-if="
                  contact.personalFax &&
                    contact.personalPhone &&
                    contact.personalFax !== contact.personalPhone
                "
                class="stroke"
              >/</span>
              <span
                v-if="contact.personalFax && contact.personalFax !== contact.personalPhone"
                class="stroke"
              >{{ contact.personalFax }}</span>
            </span>
          </div>
          <div
            v-if="contact.personalMobile"
            class="row"
          >
            <span class="value">
              <span class="stroke">{{ t('CONTACTSWEBCLIENT/LABEL_MOBILE') }}</span>
              <span>{{ contact.personalMobile }}</span>
            </span>
          </div>
        </div>

        <div
          v-if="!businessIsEmpty"
          class="fieldset"
        >
          <h2>{{ t('CONTACTSWEBCLIENT/HEADING_BUSINESS_INFO') }}</h2>

          <div
            v-if="contact.businessEmail && contact.businessEmail !== contact.email"
            class="row"
          >
            <span class="value">
              <span>{{ contact.businessEmail }}</span>
            </span>
          </div>
          <div
            v-if="contact.businessCompany"
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.businessDepartment"
                class="stroke"
              >{{ t('CONTACTSWEBCLIENT/LABEL_WORK_IN') }}</span>
              <span
                v-if="contact.businessCompany"
                class="stroke"
              >{{ contact.businessCompany }}</span>
              <span v-if="contact.businessDepartment && contact.businessCompany">, </span>
              <span
                v-if="contact.businessDepartment"
                class="stroke"
              >{{ contact.businessDepartment }}</span>
              <span v-if="contact.businessCompany && contact.businessJob">, </span>
              <span
                v-if="contact.businessJob"
                class="stroke"
              >{{ contact.businessJob }}</span>
            </span>
          </div>
          <div
            v-if="contact.businessStreetAddress || contact.businessOffice"
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.businessStreetAddress"
                class="stroke"
              >{{ contact.businessStreetAddress }}</span>
              <span v-if="contact.businessStreetAddress && contact.businessOffice">, </span>
              <span
                v-if="contact.businessOffice"
                class="stroke"
              >{{ t('CONTACTSWEBCLIENT/LABEL_OFFICE') }}</span>
              <span
                v-if="contact.businessOffice"
                class="stroke"
              >{{ contact.businessOffice }}</span>
            </span>
          </div>
          <div
            v-if="
              contact.businessCity ||
                contact.businessState ||
                contact.businessCountry ||
                contact.businessZipCode
            "
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.businessCity"
                class="stroke"
              >{{ contact.businessCity }}</span>
              <span v-if="contact.businessState && contact.businessCity">, </span>
              <span
                v-if="contact.businessState"
                class="stroke"
              >{{ contact.businessState }}</span>
              <span v-if="contact.businessCountry && contact.businessState">, </span>
              <span
                v-if="contact.businessCountry"
                class="stroke"
              >{{ contact.businessCountry }}</span>
              <span v-if="contact.businessCountry && contact.businessZipCode">, </span>
              <span
                v-if="contact.businessZipCode"
                class="stroke"
              >{{ contact.businessZipCode }}</span>
            </span>
          </div>
          <div
            v-if="contact.businessWeb"
            class="row"
          >
            <span class="value">
              <a
                class="button"
                target="_blank"
                :href="`//${contact.businessWeb}`"
              >{{ contact.businessWeb }}</a>
            </span>
          </div>
          <div
            v-if="contact.businessFax || contact.businessPhone"
            class="row"
          >
            <span class="value">
              <span
                v-if="contact.businessPhone"
                class="stroke"
              >{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>
              <span
                v-if="contact.businessFax && contact.businessPhone"
                class="stroke"
              >/</span>
              <span
                v-if="contact.businessFax"
                class="stroke"
              >{{ t('CONTACTSWEBCLIENT/LABEL_FAX') }}</span>
              <span
                v-if="contact.businessPhone"
                class="stroke"
              >{{ contact.businessPhone }}</span>
              <span
                v-if="
                  contact.businessFax &&
                    contact.businessPhone &&
                    contact.businessFax !== contact.businessPhone
                "
                class="stroke"
              >/</span>
              <span
                v-if="contact.businessFax && contact.businessFax !== contact.businessPhone"
                class="stroke"
              >{{ contact.businessFax }}</span>
            </span>
          </div>
        </div>

        <div
          v-if="!otherIsEmpty"
          class="fieldset"
        >
          <h2>{{ t('CONTACTSWEBCLIENT/HEADING_OTHER_INFO') }}</h2>
          <div
            v-if="contact.otherBirthday"
            class="row"
          >
            <span class="value">
              <span class="stroke">{{ t('CONTACTSWEBCLIENT/LABEL_BORN') }}</span>
              <span class="stroke">{{ contact.otherBirthday }}</span>
            </span>
          </div>
          <div
            v-if="contact.otherEmail && contact.otherEmail !== contact.email"
            class="row"
          >
            <span class="value">
              <span>{{ contact.otherEmail }}</span>
            </span>
          </div>
          <div
            v-if="contact.otherNotes"
            class="row"
          >
            <span class="stroke">{{ contact.otherNotes }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div
    v-if="showButtons"
    class="buttons buttons_position"
  >
    <a
      v-if="showSendMail"
      class="link"
      href="javascript:void(0)"
      @click.prevent="sendMail"
    >
      {{ t('CONTACTSWEBCLIENT/ACTION_SEND_MAIL') }}
    </a>
    <span
      v-if="showViewMails"
      class="link"
      @click="searchMessagesByEmail"
    >
      {{ t('CONTACTSWEBCLIENT/ACTION_VIEW_CONTACT_MAILS') }}
    </span>
  </div>
</template>

<script lang="ts">
export default {
  name: 'ContactCardPopup',
}
</script>
