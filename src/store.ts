import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useStore = defineStore('Game', () => {
  const currentLevelIndex = ref(0)
  const isShowLevel = ref(true)

  const setCurrentLevelIndex = (index: number) => {
    currentLevelIndex.value = index
  }

  const setIsShowLevel = (bol: boolean) => {
    isShowLevel.value = bol
  }

  return {
    currentLevelIndex,
    isShowLevel,
    setCurrentLevelIndex,
    setIsShowLevel,
  }
})
