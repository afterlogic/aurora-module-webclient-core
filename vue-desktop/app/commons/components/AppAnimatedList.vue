<script setup lang="ts" generic="T">
import { AnimatePresence, motion } from 'motion-v'

import { listItemCollapseMotion } from '@/commons/motion/listItemCollapse'

defineProps<{
  items: T[]
  getKey: (item: T) => string
  containerClass?: string | Record<string, boolean> | Array<string | Record<string, boolean>>
}>()

defineSlots<{
  default: (props: { item: T }) => unknown
}>()
</script>

<template>
  <div :class="containerClass">
    <AnimatePresence mode="popLayout" :initial="false">
      <motion.div
        v-for="item in items"
        :key="getKey(item)"
        v-bind="listItemCollapseMotion"
        style="overflow: hidden"
      >
        <slot :item="item" />
      </motion.div>
    </AnimatePresence>
  </div>
</template>
