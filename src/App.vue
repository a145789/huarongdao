<script setup lang="ts" vapor>
import { ref, watchEffect } from 'vue'
import Game from './components/Game.vue'
import Level from './components/Level.vue'
import { useStore } from '@/store'

const store = useStore()
const isDark = ref(Boolean(localStorage.getItem('huarongdao_dark')))

watchEffect(() => {
  document.body.classList.toggle('dark', isDark.value)
  localStorage.setItem('huarongdao_dark', isDark.value ? 'true' : '')
})
</script>

<template>
  <div
    class="h-full w-full flex justify-center relative bg-#9abeaf dark:bg-#141e1b transition duration-700"
  >
    <div class="m-42px mt-110px">
      <h2 class="text-center text-#229453 dark:text-#d17525">华容道</h2>
      <Transition appear name="fade" mode="out-in">
        <Level v-if="store.isShowLevel" />
        <Game v-else />
      </Transition>
    </div>

    <button
      type="button"
      class="absolute top-10 right-10 cursor-pointer border-none bg-transparent p-0 leading-none"
      :style="{ color: isDark ? '#fff' : '#ddd', fontSize: '36px' }"
      aria-label="切换主题"
      @click="isDark = !isDark"
    >
      <Transition name="fade" mode="out-in">
        <svg
          v-if="!isDark"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 28 28"
          width="1em"
          height="1em"
        >
          <path
            fill="currentColor"
            d="M13.668 2.97a.75.75 0 0 1 .788-.93C20.627 2.536 25.48 7.7 25.48 14c0 6.628-5.372 12-12 12a11.995 11.995 0 0 1-10.378-5.972a.75.75 0 0 1 .469-1.106c1.599-.393 3.55-1.024 5.32-2.004c1.773-.983 3.31-2.287 4.168-4.003c1.714-3.427 1.261-7.345.609-9.945z"
          />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="1em" height="1em">
          <path
            fill="currentColor"
            d="M8 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1A.5.5 0 0 1 8 1zm0 10a3 3 0 1 0 0-6a3 3 0 0 0 0 6zm0-1a2 2 0 1 1 0-4a2 2 0 0 1 0 4zm6.5-1.5a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1h1zM8 13a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1A.5.5 0 0 1 8 13zM2.5 8.5a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1h1zm.646-5.354a.5.5 0 0 1 .708 0l1 1a.5.5 0 1 1-.708.708l-1-1a.5.5 0 0 1 0-.708zm.708 9.708a.5.5 0 1 1-.708-.707l1-1a.5.5 0 0 1 .708.707l-1 1zm9-9.708a.5.5 0 0 0-.708 0l-1 1a.5.5 0 0 0 .708.708l1-1a.5.5 0 0 0 0-.708zm-.708 9.708a.5.5 0 0 0 .708-.707l-1-1a.5.5 0 0 0-.708.707l1 1z"
          />
        </svg>
      </Transition>
    </button>
  </div>
</template>

<style>
html,
body,
#app {
  height: 100%;
  width: 100%;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
