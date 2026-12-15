/**
 * 华容道 A* 自动求解器
 *
 * 思路非常简单，分 4 步：
 * 1. 把棋盘局面编码成一个「状态」：记录每块棋子左上角所在的格子编号。
 * 2. 从当前状态出发，枚举所有「走一步」能到达的新状态（邻居）。
 * 3. 用 A* 算法在这些状态里搜索：f = g + h
 *    - g：从起点走到当前状态已经走了几步
 *    - h：估计还要走几步（启发函数），这里用曹操到出口的曼哈顿距离
 * 4. 找到曹操到达出口的状态后，顺着「父节点」倒推回起点，就得到了每一步该怎么走。
 */

export interface Piece {
  top: number
  left: number
  width: number
  height: number
  name: string
}

export type MoveDir = 'up' | 'down' | 'left' | 'right'

/** 一步走法：把第 index 块棋子往 dir 方向移动一格 */
export interface Move {
  index: number
  dir: MoveDir
}

/** 棋盘：4 列 × 5 行，每格 60px */
const CELL = 60
const COLS = 4
const ROWS = 5

/** 曹操的胜利位置（和 Game.vue 里的通关判断一致） */
const GOAL_TOP = 180
const GOAL_LEFT = 60

/**
 * 一个「状态」就是每块棋子左上角的格子编号（行 * 列数 + 列）。
 * 每块棋子的宽高是固定的，所以左上角格子就能唯一确定它的位置。
 * 棋子顺序和 layout 数组顺序一致，所以不需要记录名字。
 */
type State = number[]

const DIRECTIONS: { dir: MoveDir; dr: number; dc: number }[] = [
  { dir: 'up', dr: -1, dc: 0 },
  { dir: 'down', dr: 1, dc: 0 },
  { dir: 'left', dr: 0, dc: -1 },
  { dir: 'right', dr: 0, dc: 1 },
]

/** 像素坐标 -> 格子编号 */
function toCell(top: number, left: number) {
  return (top / CELL) * COLS + left / CELL
}

/** 格子编号 -> 像素坐标 */
function fromCell(cell: number) {
  return {
    top: Math.floor(cell / COLS) * CELL,
    left: (cell % COLS) * CELL,
  }
}

/** 把状态画到一张二维网格上，格子里存占用它的棋子下标，-1 表示空格 */
function buildGrid(state: State, layout: Piece[]) {
  const grid: number[][] = Array.from({ length: ROWS }, () => Array<number>(COLS).fill(-1))
  state.forEach((cell, index) => {
    const { top, left } = fromCell(cell)
    const rows = layout[index].height / CELL
    const cols = layout[index].width / CELL
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        grid[top / CELL + r][left / CELL + c] = index
      }
    }
  })
  return grid
}

/** 枚举当前状态下所有合法的「走一步」，返回新状态和对应的走法 */
function getNeighbors(state: State, layout: Piece[], canonical: (state: State) => State) {
  const grid = buildGrid(state, layout)
  const result: { next: State; move: Move }[] = []

  state.forEach((cell, index) => {
    const row = Math.floor(cell / COLS)
    const col = cell % COLS
    const rows = layout[index].height / CELL
    const cols = layout[index].width / CELL

    for (const { dir, dr, dc } of DIRECTIONS) {
      const newRow = row + dr
      const newCol = col + dc

      // 检查移动后棋子占用的每一格：不能出界，也不能压到别的棋子
      let canMove = true
      for (let r = 0; r < rows && canMove; r++) {
        for (let c = 0; c < cols; c++) {
          const tr = newRow + r
          const tc = newCol + c
          if (tr < 0 || tr >= ROWS || tc < 0 || tc >= COLS) {
            canMove = false
            break
          }
          const occupant = grid[tr][tc]
          if (occupant !== -1 && occupant !== index) {
            canMove = false
            break
          }
        }
      }
      if (!canMove) continue

      // 注意：这里要复制一份新状态，不能直接改原来的 state
      const next = state.slice()
      next[index] = newRow * COLS + newCol
      result.push({ next: canonical(next), move: { index, dir } })
    }
  })

  return result
}

/** 两个棋子形状是否一样（形状一样在规则上就完全等价） */
function sameShape(a: Piece, b: Piece) {
  return a.width === b.width && a.height === b.height
}

/**
 * 状态归一化（对称性剪枝）：
 * 形状相同的棋子（4 个兵、4 个竖将……）在规则上是可以互换的，
 * 把同一形状组里的位置从小到大排好、再按顺序分给组内棋子，
 * 这样「兵 A 在左、兵 B 在右」和「兵 B 在左、兵 A 在右」会被当成同一个状态，状态数能少上千倍。
 */
function createCanonical(layout: Piece[]) {
  const groups: number[][] = []
  layout.forEach((piece, index) => {
    const group = groups.find((g) => sameShape(layout[g[0]], piece))
    if (group) group.push(index)
    else groups.push([index])
  })

  return (state: State): State => {
    const result = state.slice()
    for (const group of groups) {
      const cells = group.map((index) => state[index]).sort((a, b) => a - b)
      group.forEach((index, i) => {
        result[index] = cells[i]
      })
    }
    return result
  }
}

interface OpenNode {
  key: string
  state: State
  g: number
  f: number
}

/**
 * 极简二叉最小堆：按 f 值从小到大取出节点。
 * 用数组线性扫描也能跑，但状态数多的时候会慢到没法用，所以加个十几行的堆。
 */
class MinHeap {
  private items: OpenNode[] = []

  get size() {
    return this.items.length
  }

  push(node: OpenNode) {
    const items = this.items
    items.push(node)
    let i = items.length - 1
    // 不断和父节点比较，比父节点小就交换（上浮）
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (items[parent].f <= items[i].f) break
      ;[items[parent], items[i]] = [items[i], items[parent]]
      i = parent
    }
  }

  pop(): OpenNode | undefined {
    const items = this.items
    if (items.length === 0) return undefined
    const top = items[0]
    const last = items.pop()!
    if (items.length > 0) {
      items[0] = last
      let i = 0
      // 不断和较小的子节点比较，比子节点大就交换（下沉）
      while (true) {
        const left = i * 2 + 1
        const right = left + 1
        let smallest = i
        if (left < items.length && items[left].f < items[smallest].f) smallest = left
        if (right < items.length && items[right].f < items[smallest].f) smallest = right
        if (smallest === i) break
        ;[items[i], items[smallest]] = [items[smallest], items[i]]
        i = smallest
      }
    }
    return top
  }
}

/** 启发函数 h：曹操左上角到目标格子的曼哈顿距离（每走一格距离最多减少 1，所以不会高估） */
function heuristic(caocaoCell: number, goalCell: number) {
  const r1 = Math.floor(caocaoCell / COLS)
  const c1 = caocaoCell % COLS
  const r2 = Math.floor(goalCell / COLS)
  const c2 = goalCell % COLS
  return Math.abs(r1 - r2) + Math.abs(c1 - c2)
}

/** 在归一化状态里倒推出来的走法，额外记录起点和终点格子，方便还原成真实棋子 */
interface CanonicalMove extends Move {
  from: number
  to: number
}

/**
 * 用 A* 求从当前局面到曹操到达出口的最短走法序列。
 * 无解时返回 null；已经通关时返回空数组。
 */
export function solve(layout: Piece[]): Move[] | null {
  const canonical = createCanonical(layout)
  const startReal: State = layout.map((piece) => toCell(piece.top, piece.left))
  const start = canonical(startReal)
  const startKey = start.join(',')
  const caocaoIndex = layout.findIndex((piece) => piece.name === '曹操')
  const goalCell = toCell(GOAL_TOP, GOAL_LEFT)

  // 记录每个状态是从哪个状态、走哪一步过来的，用于最后倒推路径
  const cameFrom = new Map<string, { prevKey: string; prevState: State; move: Move }>()
  // 记录到达每个状态已知的最少步数 g
  const gScore = new Map<string, number>([[startKey, 0]])
  // 已经确定最优、不用再展开的状态
  const closed = new Set<string>()

  // 开放列表（待探索的状态），按 f 值取最小
  const open = new MinHeap()
  open.push({
    key: startKey,
    state: start,
    g: 0,
    f: heuristic(start[caocaoIndex], goalCell),
  })

  let path: CanonicalMove[] | null = null

  while (open.size > 0) {
    // 1. 取出 f 最小的状态
    const current = open.pop()!
    // 同一个状态可能被多次放入开放列表，取过一次之后其余的跳过
    if (closed.has(current.key)) continue
    closed.add(current.key)

    // 2. 曹操到达出口，说明找到了答案，顺着 cameFrom 倒推路径
    if (current.state[caocaoIndex] === goalCell) {
      path = []
      let key = current.key
      while (key !== startKey) {
        const record = cameFrom.get(key)!
        // record.prevState 是走这一步之前的局面，index 是棋子在这份局面里的下标
        const { dr, dc } = DIRECTIONS.find((d) => d.dir === record.move.dir)!
        const from = record.prevState[record.move.index]
        path.push({
          ...record.move,
          from,
          to: from + dr * COLS + dc,
        })
        key = record.prevKey
      }
      path.reverse()
      break
    }

    // 3. 展开所有邻居，更新 g 值并放入开放列表
    for (const { next, move } of getNeighbors(current.state, layout, canonical)) {
      const nextKey = next.join(',')
      if (closed.has(nextKey)) continue

      const nextG = current.g + 1
      if (nextG < (gScore.get(nextKey) ?? Infinity)) {
        gScore.set(nextKey, nextG)
        cameFrom.set(nextKey, { prevKey: current.key, prevState: current.state, move })
        open.push({
          key: nextKey,
          state: next,
          g: nextG,
          f: nextG + heuristic(next[caocaoIndex], goalCell),
        })
      }
    }
  }

  if (!path) return null

  // 4. 归一化状态里棋子身份可能被互换过，这里把走法还原到真实棋子上：
  //    对每一步，找到真实局面里「位于 from 格子、形状相同」的那块棋子，让它走这一步
  const realState = startReal.slice()
  const moves: Move[] = []
  for (const step of path) {
    const realIndex = realState.findIndex(
      (cell, i) => cell === step.from && sameShape(layout[i], layout[step.index]),
    )
    realState[realIndex] = step.to
    moves.push({ index: realIndex, dir: step.dir })
  }
  return moves
}
