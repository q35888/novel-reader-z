import { useEffect } from 'react'
import { useSyncExternalStore } from 'react'
import { store } from './store.js'

/** 订阅全局快照；快照对象只在 emit 时换新，引用稳定。 */
export function useStore() {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
}

/** 只取一个字段，避免整页因为无关字段重渲染。 */
export function useStoreField(pick) {
  const state = useStore()
  return pick(state)
}

export { useEffect }
