import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

/** 弹性开关 */
export function Switch({ on, onChange, label }) {
  return (
    <button
      type="button"
      className="nr-switch"
      role="switch"
      aria-checked={on ? 'true' : 'false'}
      aria-label={label}
      data-on={on ? 'true' : 'false'}
      onClick={() => onChange(!on)}
    />
  )
}

/** 分段控件：选项少时比下拉更快 */
export function Segmented({ value, options, onChange, label }) {
  return (
    <div className="nr-seg" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          data-on={value === option.value ? 'true' : 'false'}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** 一行设置：左标题 + 右侧控件 */
export function Row({ title, desc, children, disabled }) {
  return (
    <div className="nr-row" data-disabled={disabled ? 'true' : 'false'}>
      <div className="nr-row-main">
        <div className="nr-row-title">{title}</div>
        {desc ? <div className="nr-row-desc">{desc}</div> : null}
      </div>
      {children ? <div className="nr-row-side">{children}</div> : null}
    </div>
  )
}

export function Card({ children }) {
  return <div className="nr-card">{children}</div>
}

export function Btn({ children, onClick, tone, disabled, title }) {
  return (
    <button type="button" className="nr-btn" data-tone={tone} onClick={onClick} disabled={disabled} title={title}>
      {children}
    </button>
  )
}

/** 页签 + 滑动指示条 */
export function Tabs({ value, items, onChange }) {
  const listRef = useRef(null)
  const refs = useRef([])
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })
  const labels = items.map((item) => item.label).join('\u0000')

  const measure = () => {
    const index = items.findIndex((item) => item.value === value)
    const node = refs.current[index]
    const host = listRef.current
    if (!node || !host) return
    // 用相对容器的矩形：不受 offsetParent 与字体替换影响
    const box = node.getBoundingClientRect()
    const base = host.getBoundingClientRect()
    setIndicator({ left: box.left - base.left, width: box.width, ready: true })
  }

  useLayoutEffect(measure, [value, labels])

  useEffect(() => {
    window.addEventListener('resize', measure)
    // 文案随语言变化时宽度会变，观察元素本身比监听窗口可靠
    const observer = new ResizeObserver(measure)
    if (listRef.current) observer.observe(listRef.current)
    for (const node of refs.current) if (node) observer.observe(node)
    document.fonts?.ready.then(measure).catch(() => {})
    return () => {
      window.removeEventListener('resize', measure)
      observer.disconnect()
    }
  }, [labels])

  return (
    <div className="nr-tabs" role="tablist" ref={listRef}>
      {items.map((item, index) => (
        <button
          key={item.value}
          ref={(node) => {
            refs.current[index] = node
          }}
          type="button"
          role="tab"
          className="nr-tab"
          aria-selected={value === item.value ? 'true' : 'false'}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
      <span
        className="nr-tab-indicator"
        aria-hidden="true"
        style={{
          width: `${indicator.width}px`,
          transform: `translateX(${indicator.left}px)`,
          opacity: indicator.ready ? 1 : 0,
        }}
      />
    </div>
  )
}

/** 进度条 */
export function Bar({ percent }) {
  return (
    <div className="nr-meter">
      <i style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
    </div>
  )
}
