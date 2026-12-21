import React, { useState } from 'react'

const ICONS = {
  book: 'M4 18V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0 0 4h13m-2-4v4M9 3v8l2-1.5 2 1.5V3',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  back: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  swap: 'm7 9 5-5 5 5m-10 6 5 5 5-5',
  target: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-8-10v4m0 12v4M2 12h4m12 0h4m-11 0h2',
  add: 'M12 5v14M5 12h14',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  refresh: 'M20 4v6h-6M4 20v-6h6M4.8 8a8 8 0 0 1 13.3-1.3L20 10M4 14l1.9 3.3A8 8 0 0 0 19.2 16',
  rotate: 'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5',
  folder: 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
  upload: 'M12 16V3m-5 5 5-5 5 5M3 14v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  list: 'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  mark: 'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z',
  terminal: 'm5 8 4 4-4 4m6 0h8',
}

export function Icon({ name, size = 16 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>
}

/** 保留输入中的空格，完成组词才同步到预览和正文。落盘防抖由共享设置负责。 */
export function SettingInput({ value, label, maxLength, placeholder, list, onChange }) {
  const [draft, setDraft] = useState(null)
  const apply = raw => {
    if (raw.trim() !== value) onChange(raw)
  }
  return <input className="nr-input" aria-label={label} maxLength={maxLength} placeholder={placeholder} list={list}
    value={draft ?? value}
    onChange={event => {
      setDraft(event.target.value)
      if (!event.nativeEvent.isComposing) apply(event.target.value)
    }}
    onCompositionEnd={event => apply(event.currentTarget.value)}
    onBlur={() => setDraft(null)}
    onKeyDown={event => {
      if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
        event.preventDefault()
        event.currentTarget.blur()
      }
    }} />
}

export function Search({ value, label, onChange, onEnter }) {
  return (
    <label className="nr-search">
      <Icon name="search" />
      <input type="search" aria-label={label} placeholder={label} value={value} autoComplete="off"
        onChange={event => onChange(event.target.value)}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'Enter') {
            event.preventDefault()
            onEnter?.()
          } else if (event.key === 'Escape' && value) {
            event.preventDefault()
            event.stopPropagation()
            onChange('')
          }
        }} />
    </label>
  )
}

// 焦点与选择一起移动，Tab 一次就能跳过整组按钮。
function moveChoice(event, options, index, onChange) {
  const count = options.length
  const next = { ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count,
    Home: 0, End: count - 1 }[event.key]
  if (next === undefined || event.altKey || event.metaKey || event.ctrlKey) return
  event.preventDefault()
  event.currentTarget.parentElement.children[next].focus()
  onChange(options[next].value)
}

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
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          tabIndex={value === option.value ? 0 : -1}
          onKeyDown={event => moveChoice(event, options, index, onChange)}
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

/** 滑杆 + 极简步进按钮，双击数值恢复默认值。 */
export function StepperRange({
  value,
  min,
  max,
  step,
  defaultValue,
  label,
  format,
  decreaseLabel,
  increaseLabel,
  onChange,
}) {
  const decimals = Math.max(0, (String(step).split('.')[1] || '').length)
  const clamp = next => {
    const rounded = Number(next.toFixed(decimals))
    return Math.min(max, Math.max(min, rounded))
  }
  const atMin = value <= min + 1e-6
  const atMax = value >= max - 1e-6
  const text = format ? format(value) : String(value)
  const progress = max > min ? ((value - min) / (max - min)) * 100 : 0

  return (
    <div className="nr-stepper" data-grow="true">
      <button
        type="button"
        className="nr-step-btn"
        aria-label={decreaseLabel ? `${decreaseLabel} ${label}` : label}
        disabled={atMin}
        onClick={() => onChange(clamp(value - step))}
      >
        <Icon name="minus" size={12} />
      </button>
      <input
        className="nr-range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        style={{ '--nr-range-p': `${Math.min(100, Math.max(0, progress))}%` }}
        onChange={event => onChange(clamp(Number(event.target.value)))}
      />
      <button
        type="button"
        className="nr-step-btn"
        aria-label={increaseLabel ? `${increaseLabel} ${label}` : label}
        disabled={atMax}
        onClick={() => onChange(clamp(value + step))}
      >
        <Icon name="plus" size={12} />
      </button>
      <span
        className="nr-range-val nr-num"
        data-modified={defaultValue !== undefined && Math.abs(value - defaultValue) > 1e-6 ? 'true' : 'false'}
        onDoubleClick={() => { if (defaultValue !== undefined) onChange(defaultValue) }}
      >
        {text}
      </span>
    </div>
  )
}

/** 键盘键帽 */
export function Kbd({ children }) {
  return <kbd className="nr-kbd">{children}</kbd>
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

export function Card({ children, title }) {
  return <div className="nr-card">
    {title && <h3 className="nr-section-label">{title}</h3>}
    {children}
  </div>
}

export function Btn({ children, onClick, tone, disabled, title, label }) {
  return (
    <button type="button" className="nr-btn" data-tone={tone} onClick={onClick} disabled={disabled} aria-label={label} title={title}>
      {children}
    </button>
  )
}

export function Tabs({ id, label, value, items, onChange }) {
  return (
    <div className="nr-tabs" role="tablist" aria-label={label}>
      {items.map((item, index) => (
        <button
          key={item.value}
          id={`${id}-${item.value}`}
          aria-controls={`${id}-panel`}
          tabIndex={value === item.value ? 0 : -1}
          onKeyDown={event => moveChoice(event, items, index, onChange)}
          type="button"
          role="tab"
          className="nr-tab"
          aria-selected={value === item.value ? 'true' : 'false'}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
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
