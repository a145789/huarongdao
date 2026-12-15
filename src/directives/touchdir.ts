import type { VaporDirective } from 'vue'

export enum Direction {
  LEFT = 'left',
  RIGHT = 'right',
  UP = 'up',
  DOWN = 'down',
}

type TouchDirHandler = (dir: Direction, e: TouchEvent) => void

interface TouchDirOptions {
  handler: TouchDirHandler
  range?: number
}

/**
 * Vapor 版滑动方向指令，替代已不再兼容 Vapor 的 vtouchdir。
 * 用法：v-touchdir.prevent="(dir) => handle(dir, index)"
 */
export const vTouchdir: VaporDirective<
  HTMLElement,
  TouchDirHandler | TouchDirOptions,
  'prevent' | 'stop' | 'self'
> = (el, getValue, _arg, modifiers) => {
  let startPageX = 0
  let startPageY = 0

  const resolve = () => {
    const value = getValue?.()
    if (!value) return null
    return typeof value === 'function'
      ? { handler: value, range: 10 }
      : { handler: value.handler, range: value.range ?? 10 }
  }

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length !== 1) return
    if (modifiers?.self && e.target !== el) return
    if (modifiers?.prevent) e.preventDefault()
    if (modifiers?.stop) e.stopPropagation()
    startPageX = Math.round(e.touches[0].pageX)
    startPageY = Math.round(e.touches[0].pageY)
  }

  const onTouchEnd = (e: TouchEvent) => {
    if (e.changedTouches.length !== 1) return
    if (modifiers?.self && e.target !== el) return
    if (modifiers?.prevent) e.preventDefault()
    if (modifiers?.stop) e.stopPropagation()

    const resolved = resolve()
    if (!resolved) return

    const endPageX = Math.round(e.changedTouches[0].pageX)
    const endPageY = Math.round(e.changedTouches[0].pageY)
    const deltaX = endPageX - startPageX
    const deltaY = endPageY - startPageY

    if (Math.abs(deltaX) < resolved.range && Math.abs(deltaY) < resolved.range) return

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      resolved.handler(deltaX > 0 ? Direction.RIGHT : Direction.LEFT, e)
    } else {
      resolved.handler(deltaY > 0 ? Direction.DOWN : Direction.UP, e)
    }
  }

  el.addEventListener('touchstart', onTouchStart, { passive: false })
  el.addEventListener('touchend', onTouchEnd, { passive: false })

  return () => {
    el.removeEventListener('touchstart', onTouchStart)
    el.removeEventListener('touchend', onTouchEnd)
  }
}
