<script setup lang="ts" vapor>
import { gameConfig } from '@/constants'
import { useStore } from '@/store'

const store = useStore()

function setLevel(index: number) {
  store.setCurrentLevelIndex(index)
  store.setIsShowLevel(false)
}
</script>

<template>
  <div>
    <div class="flex flex-wrap">
      <div
        class="cursor-pointer underline mr-6 mb-3 text-#5d655f dark:text-#d1d5db text-18px"
        v-for="(level, index) in gameConfig"
        :key="level.name"
        @click="setLevel(index)"
      >
        {{ level.name }}
      </div>
    </div>
    <div class="mt-20px dark:text-#d1d5db text-center">v1.0.0</div>
  </div>
</template>
