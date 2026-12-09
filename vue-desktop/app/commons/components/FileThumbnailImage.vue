<script setup lang="ts">
import { useFileThumbnail } from '@/commons/composables/useFileThumbnail'

const props = defineProps<{
  thumbnailUrl?: string
  isLink?: boolean
  thumbnailExternalUrl?: string
  linked?: boolean
  extension: string
  iconClass?: string | string[] | Record<string, boolean>
}>()

const { thumbnailSrc, onThumbnailLoad } = useFileThumbnail({
  thumbnailUrl: () => props.thumbnailUrl ?? '',
  isLink: () => props.isLink ?? false,
  thumbnailExternalUrl: () => props.thumbnailExternalUrl ?? '',
  linked: () => props.linked ?? false,
})
</script>

<template>
  <img
    v-if="thumbnailSrc !== ''"
    :src="thumbnailSrc"
    alt=""
    @load="onThumbnailLoad"
  />
  <span
    v-else
    class="icon"
    :class="iconClass ?? extension"
  ></span>
</template>
