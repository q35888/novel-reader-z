/** 输入框入口与浮层共用的小开关。 */
let open = false
const listeners = new Set()

export const board = {
  get: () => open,
  toggle(next) {
    open = typeof next === 'boolean' ? next : !open
    for (const listener of listeners) listener()
  },
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
