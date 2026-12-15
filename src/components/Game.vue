<script setup lang="ts" vapor>
import { ref } from 'vue'
import { useStore } from '@/store'
import { gameConfig } from '@/constants'
import { vTouchdir, Direction } from '@/directives/touchdir'
import { solve } from '@/solver'

const store = useStore()

const { layout: genLayout, name: gameName } = gameConfig[store.currentLevelIndex]

const layout = ref(genLayout())
const step = ref(0)
const visible = ref(false)
const autoPlaying = ref(false)
const remaining = ref(0)
let autoTimer: ReturnType<typeof setTimeout> | undefined

function stopAuto() {
  if (autoTimer !== undefined) clearTimeout(autoTimer)
  autoTimer = undefined
  autoPlaying.value = false
  remaining.value = 0
}

// 用 A* 算出解法后，每隔 250ms 自动执行一步
function autoSolve() {
  if (autoPlaying.value) return
  const moves = solve(layout.value)
  if (!moves) {
    alert('当前局面无解')
    return
  }
  autoPlaying.value = true
  let i = 0
  const next = () => {
    if (i >= moves.length) {
      stopAuto()
      return
    }
    const move = moves[i++]
    remaining.value = moves.length - i
    handle(move.dir as Direction, move.index)
    autoTimer = setTimeout(next, 250)
  }
  next()
}

function backLevel() {
  stopAuto()
  store.setIsShowLevel(true)
}
function rest() {
  stopAuto()
  layout.value = genLayout()
  step.value = 0
}

function modalHandle(type: 'rest' | 'backLevel') {
  if (type === 'rest') {
    rest()
  } else {
    backLevel()
  }

  visible.value = false
}

function genPx(num: number) {
  return num + 'px'
}

function handle(dir: Direction, index: number) {
  const { top, left, width, height, name } = layout.value[index]
  let newTop = top
  let newLeft = left
  switch (dir) {
    case Direction.UP:
      newTop = top - 60
      break
    case Direction.DOWN:
      newTop = top + 60
      break
    case Direction.LEFT:
      newLeft = left - 60
      break
    case Direction.RIGHT:
      newLeft = left + 60
      break

    default:
      break
  }
  if (newTop < 0 || newTop + height > 300 || newLeft < 0 || newLeft + width > 240) {
    return
  }

  if (
    layout.value.some(({ top: t, left: l, width: w, height: h }, i) => {
      if (i === index) {
        return false
      }
      switch (dir) {
        case Direction.UP:
          return (
            top === t + h &&
            newTop < t + h &&
            ((newLeft >= l && newLeft + width <= l + w) || (newLeft < l + w && newLeft + width > l))
          )
        case Direction.DOWN:
          return (
            top + height === t &&
            newTop + height > t &&
            ((newLeft >= l && newLeft + width <= l + w) || (newLeft < l + w && newLeft + width > l))
          )
        case Direction.LEFT:
          return (
            left === l + w &&
            newLeft < l + w &&
            ((newTop >= t && newTop + height <= t + h) || (newTop < t + h && newTop + height > t))
          )
        case Direction.RIGHT:
          return (
            left + width === l &&
            newLeft + width > l &&
            ((newTop >= t && newTop + height <= t + h) || (newTop < t + h && newTop + height > t))
          )

        default:
          return false
      }
    })
  ) {
    return
  }

  layout.value[index] = { ...layout.value[index], top: newTop, left: newLeft }
  step.value++
  if (name === '曹操' && newTop === 180 && newLeft === 60) {
    visible.value = true
  }
}
</script>

<template>
  <div>
    <h3 class="text-#549b70 dark:text-#d1d5db text-center">{{ gameName }}</h3>
    <div
      class="w-240px h-300px border-4px border-solid border-#141e1b33 dark:border-#0d8e66 relative transition duration-700"
    >
      <div
        v-for="(item, index) in layout"
        :key="index"
        class="flex justify-center items-center font-20px absolute rounded-md box-border border-2px border-#9abeaf dark:border-#141e1b transition-all"
        :style="{
          top: genPx(item.top),
          left: genPx(item.left),
          width: genPx(item.width),
          height: genPx(item.height),
          backgroundColor: item.backgroundColor,
        }"
        v-touchdir.prevent="(dir) => handle(dir, index)"
      >
        {{ item.name }}
      </div>
      <div
        class="absolute w-120px h-4px -bottom-4px left-60px bg-#9abeaf dark:bg-#141e1b transition duration-700"
      />
    </div>
    <div class="flex justify-around mt-2 dark:text-#eee">
      <div>步数：{{ step }}</div>
      <div
        :class="autoPlaying ? 'cursor-not-allowed opacity-60' : 'cursor-pointer underline'"
        @click="autoSolve"
      >
        {{ autoPlaying ? `自动通关中(剩${remaining}步)` : '自动通关' }}
      </div>
      <div class="cursor-pointer underline" @click="rest">重置</div>
      <div class="cursor-pointer underline" @click="backLevel">返回关卡</div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <Transition name="fade" mode="out-in">
        <div class="fixed h-full w-full top-0 z-50 overflow-hidden" v-show="visible">
          <div class="absolute h-full w-full bg-gray-600 opacity-75" />
          <div class="absolute h-full w-full flex items-center justify-center">
            <div class="bg-#9abeaf dark:bg-#141e1b rounded-lg shadow-xl px-6 py-6 overflow-hidden">
              <h3 class="text-#549b70 dark:text-#d1d5db text-center">
                恭喜你，通关{{ gameName }}！
              </h3>
              <div class="text-#229453 dark:text-#d1d5db mt-8 text-center font-bold">
                仅用了 {{ step }} 步，太厉害了。
              </div>
              <div class="text-#229453 dark:text-#d1d5db mt-4 text-center w-200px">
                Give 朱浩: hope you happy everyday !!!
              </div>
              <div class="mt-12 flex justify-around">
                <div class="cursor-pointer underline dark:text-#eee" @click="modalHandle('rest')">
                  重置
                </div>
                <div
                  class="cursor-pointer underline dark:text-#eee"
                  @click="modalHandle('backLevel')"
                >
                  返回关卡
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
